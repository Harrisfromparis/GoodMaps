/**
 * Builds server/services/demo/dublin-extra.js from the ireland-places-data repository
 * (data/by-county/dublin.csv): leisure and culture places near Dublin city centre.
 *
 *   node tools/import-places.mjs /path/to/ireland-places-data/data/by-county/dublin.csv
 *
 * Sources (attribution required): Overture Maps Foundation, Places theme (CDLA Permissive 2.0);
 * Eircodes: Tailte Éireann (CC BY 4.0). Only Eircodes published by the place itself are kept.
 * The data has no accessibility or sensory details: the app says so for these places.
 */
import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DUBLIN, DUBLIN_CENTER } from '../server/services/demo/dublin.js';
import { haversineKm } from '../server/services/sensoryRoute.js';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(root, 'server/services/demo/dublin-extra.js');

/** Source category -> app interest. Anything else is left out. */
export const KIND_TO_INTEREST = {
  museum: 'culture',
  art_gallery: 'culture',
  library: 'culture',
  science_attraction: 'culture',
  historic_site: 'patrimoine',
  castle: 'patrimoine',
  monument: 'patrimoine',
  park: 'nature',
  garden: 'nature',
  beach: 'nature',
  nature_reserve: 'nature',
  national_park: 'nature',
  zoo: 'nature',
  music_venue: 'spectacles',
  theatre_venue: 'spectacles',
  movie_theater: 'spectacles',
  swimming_pool: 'sport',
  amusement_park: 'sport',
  shopping_mall: 'shopping',
  farmers_market: 'gastronomie',
};

/**
 * Mislabelled rows seen in the source (schools, offices, apartments, car parks, shops...).
 * "performing_arts_venue", "sports_and_recreation" and "market" are left out entirely for the same reason.
 */
const EXCLUDE_NAME =
  /\b(academy|school|pharmacy|car ?park|parking|gym|tots|apartments?|landings|business park|office|quarter|bar dublin|funworld)\b|^(clancy quay|the alliance|fernbank|columban centre|lansdowne place|odeon cinemas ireland)/i;

const MAX_KM = 6;
const MIN_CONFIDENCE = 0.9;
const PER_KIND = 8;

/** Minimal RFC 4180 CSV parser (quoted fields, doubled quotes, newlines in quotes). */
function parseCsv(text) {
  const rows = [];
  let row = [];
  let field = '';
  let quoted = false;
  for (let i = 0; i < text.length; i += 1) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') {
        field += '"';
        i += 1;
      } else if (c === '"') quoted = false;
      else field += c;
    } else if (c === '"') quoted = true;
    else if (c === ',') {
      row.push(field);
      field = '';
    } else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i += 1;
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
    } else field += c;
  }
  if (field || row.length) rows.push([...row, field]);
  const [header, ...data] = rows;
  return data.filter((r) => r.length === header.length).map((r) => Object.fromEntries(header.map((h, i) => [h, r[i]])));
}

/** Tidies source addresses: stray quotes, line breaks, "Unnamed Rd", repeated parts. */
export function cleanAddress(raw) {
  return raw
    .replace(/\\n|\n|\r/g, ', ')
    .replace(/["“”]/g, '')
    .replace(/\bUnnamed Rd\b/gi, '')
    .replace(/,\s*Ireland\b/gi, '')
    .split(',')
    .map((part) => part.trim())
    .filter(Boolean)
    .filter((part, i, all) => all.findIndex((q) => q.toLowerCase() === part.toLowerCase()) === i)
    .join(', ');
}

const words = (s) => new Set(s.toLowerCase().replace(/[^a-z0-9 ]/g, ' ').split(/\s+/).filter((w) => w.length > 3));
/** Same place as one of the hand-written ones? (close by and sharing a distinctive word) */
function isCurated(row) {
  return DUBLIN.some((p) => {
    if (haversineKm(p, { lat: +row.lat, lng: +row.lon }) > 0.15) return false;
    const a = words(p.name);
    return [...words(row.name)].some((w) => a.has(w));
  });
}

async function main(csvPath) {
  if (!csvPath) throw new Error('Usage: node tools/import-places.mjs <path to dublin.csv>');
  const rows = parseCsv(await readFile(csvPath, 'utf8'));
  const seen = new Set();
  const kept = [];
  const perKind = {};
  const places = rows
    .filter((r) => KIND_TO_INTEREST[r.category])
    .filter((r) => Number(r.confidence) >= MIN_CONFIDENCE && r.address.trim() && !EXCLUDE_NAME.test(r.name))
    .map((r) => ({ r, km: haversineKm(DUBLIN_CENTER, { lat: +r.lat, lng: +r.lon }) }))
    .filter(({ km }) => km <= MAX_KM)
    // Most trustworthy first: confidence, then those with a website, then closest to the centre.
    .sort((a, b) => b.r.confidence - a.r.confidence || Boolean(b.r.website) - Boolean(a.r.website) || a.km - b.km)
    .filter(({ r }) => {
      const key = r.name.toLowerCase().trim();
      if (seen.has(key) || isCurated(r)) return false;
      // Same kind of place with the same name start is a duplicate, wherever it is pinned: the source
      // has copies geocoded kilometres apart (e.g. "Dollymont Beach" / "Dollymount Beach"). The first,
      // most trustworthy copy (see the sort above) is kept.
      const stem = key.replace(/^the\s+/, '').replace(/[^a-z]/g, '').slice(0, 6);
      if (kept.some((k) => k.kind === r.category && k.stem === stem)) return false;
      perKind[r.category] = (perKind[r.category] ?? 0) + 1;
      if (perKind[r.category] > PER_KIND) return false;
      seen.add(key);
      kept.push({ kind: r.category, stem });
      return true;
    })
    .map(({ r }) => {
      const eircode = r.eircode_source === 'published by the place' ? r.eircode.trim() : '';
      const address = cleanAddress([r.address, eircode].filter(Boolean).join(', '));
      return {
        name: r.name.trim(),
        kind: r.category,
        address: /dublin/i.test(address) ? address : `${address}, Dublin`,
        lat: Math.round(+r.lat * 1e5) / 1e5,
        lng: Math.round(+r.lon * 1e5) / 1e5,
        website: /^https?:\/\//.test(r.website) ? r.website.trim() : '',
      };
    })
    .sort((a, b) => a.kind.localeCompare(b.kind) || a.name.localeCompare(b.name));

  const header = `/**
 * Generated by tools/import-places.mjs from the ireland-places-data repository. Do not edit by hand.
 * ${places.length} Dublin leisure and culture places within ${MAX_KM} km of the centre.
 * Sources: Overture Maps Foundation, Places theme (CDLA Permissive 2.0, https://docs.overturemaps.org/attribution/);
 * Eircodes: Tailte Éireann Valuation open data (CC BY 4.0), only where published by the place.
 * No accessibility or sensory details: the app says so for these places.
 */
`;
  await writeFile(OUT, `${header}export const DUBLIN_EXTRA_RAW = ${JSON.stringify(places, null, 1)};\n`);
  const counts = Object.entries(perKind).map(([k, n]) => `${k} ${Math.min(n, PER_KIND)}`).join(', ');
  console.log(`Wrote ${places.length} places to ${path.relative(root, OUT)} (${counts})`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await main(process.argv[2]);
