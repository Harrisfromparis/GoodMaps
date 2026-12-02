import { test, describe, before } from 'node:test';
import assert from 'node:assert/strict';

process.env.SUGGESTION_MODE = 'mock';
process.env.ANTHROPIC_API_KEY = '';
process.env.ROUTING_MODE = 'estimate'; // never call openrouteservice from tests

const { default: request } = await import('supertest');
const { createApp } = await import('../server/app.js');
const { DUBLIN } = await import('../server/services/demo/dublin.js');
const { demoCity, getMockSuggestions } = await import('../server/services/mockSuggestions.js');
const { activitySchema } = await import('../server/schemas.js');

const prefs = {
  city: 'Dublin',
  accessibility: ['sensoriel'],
  interests: ['culture', 'nature'],
  sensory: ['bruit', 'foule'],
  company: 'seul',
  budget: 'moyen',
  duration: 'journee',
};

describe('Dublin demo data', () => {
  test('picks Dublin by default and Paris only when asked', () => {
    assert.equal(demoCity('Dublin'), 'dublin');
    assert.equal(demoCity('Baile Átha Cliath'), 'dublin');
    assert.equal(demoCity('Cork'), 'dublin');
    assert.equal(demoCity(''), 'dublin');
    assert.equal(demoCity('Paris'), 'paris');
    assert.equal(demoCity('Páras'), 'paris');
  });

  test('every place is complete, in Dublin, and valid in all three languages', () => {
    assert.ok(DUBLIN.length >= 10);
    for (const place of DUBLIN) {
      assert.ok(place.lat > 53.25 && place.lat < 53.42 && place.lng > -6.4 && place.lng < -6.15, place.name);
      for (const lang of ['fr', 'en', 'ga']) {
        const [localised] = getMockSuggestions({ ...prefs, interests: [place.category], lang, exclude: [] }).activities.filter(
          (a) => a.lat === place.lat && a.lng === place.lng,
        ) ?? [];
        if (!localised) continue; // not in this top 5; checked below via the raw data
        assert.ok(activitySchema.safeParse(localised).success, `${place.name} (${lang})`);
        assert.equal('i18n' in localised, false);
      }
      for (const lang of ['en', 'ga']) {
        const t = place.i18n[lang];
        assert.ok(t.description && t.openingHours && t.calmHours, `${place.name} ${lang}`);
        assert.equal(t.accessibilityFeatures.length, place.accessibilityFeatures.length, `${place.name} ${lang} features`);
        assert.equal(Boolean(t.quietSpace), Boolean(place.sensory.quietSpace), `${place.name} ${lang} quiet space`);
      }
    }
  });

  test('suggestions come back in Irish, with Irish place names and city name', () => {
    const r = getMockSuggestions({ ...prefs, interests: ['culture', 'patrimoine'], lang: 'ga' });
    assert.equal(r.city, 'Baile Átha Cliath');
    assert.ok(r.activities.some((a) => a.name === 'Gailearaí Náisiúnta na hÉireann'));
    assert.ok(Math.abs(r.center.lat - 53.34) < 0.05);
  });

  test('sensory sensitivities favour the calm places', () => {
    const calm = getMockSuggestions({ ...prefs, interests: ['culture'], lang: 'en' }).activities.map((a) => a.name);
    assert.ok(calm.indexOf('Chester Beatty') < calm.indexOf('EPIC The Irish Emigration Museum'));
  });
});

describe('Dublin end to end', () => {
  let app;
  before(() => {
    app = createApp();
  });

  test('suggestions and a calm route through Dublin', async () => {
    const s = await request(app).post('/api/suggestions').send({ ...prefs, lang: 'en' });
    assert.equal(s.status, 200);
    assert.equal(s.body.city, 'Dublin');
    const r = await request(app)
      .post('/api/route')
      .send({
        stops: s.body.activities.map(({ name, category, lat, lng, sensory }) => ({ name, category, lat, lng, sensory })),
        accessibility: prefs.accessibility,
        sensory: prefs.sensory,
        duration: prefs.duration,
        lang: 'en',
      });
    assert.equal(r.status, 200);
    assert.ok(r.body.summary.stops >= 1);
    assert.equal(r.body.steps.at(-1).type, 'visit');
  });

  test('Paris demo still works', async () => {
    const s = await request(app).post('/api/suggestions').send({ ...prefs, city: 'Paris' });
    assert.equal(s.body.city, 'Paris');
    assert.ok(s.body.activities.every((a) => a.lat > 48.8 && a.lat < 48.95));
  });
});

describe('imported Dublin places (ireland-places-data)', () => {
  test('100 places, tidy, translated, honest about missing details', async () => {
    const { DUBLIN_EXTRA } = await import('../server/services/demo/dublin.js');
    assert.ok(DUBLIN_EXTRA.length >= 80, String(DUBLIN_EXTRA.length));
    for (const p of DUBLIN_EXTRA) {
      assert.ok(p.lat > 53.25 && p.lat < 53.45 && p.lng > -6.45 && p.lng < -6.05, p.name);
      assert.doesNotMatch(p.address, /["\\]|Unnamed|,\s*,/, p.name);
      assert.equal(p.sensory, undefined); // no invented sensory profile
      assert.match(p.description, /pas encore vérifiées/);
      assert.match(p.i18n.en.description, /not checked yet/);
      assert.match(p.i18n.ga.description, /seiceáilte fós/);
    }
    const names = DUBLIN_EXTRA.map((p) => p.name.toLowerCase());
    assert.equal(new Set(names).size, names.length, 'no duplicate names');
  });

  test('hand-checked places come first; imported ones appear with "new suggestions"', () => {
    const base = { ...prefs, interests: ['culture'], lang: 'en' };
    const first = getMockSuggestions(base).activities.map((a) => a.name);
    assert.ok(first.includes('Chester Beatty') && first.includes('National Gallery of Ireland'));
    const more = getMockSuggestions({ ...base, exclude: first }).activities;
    assert.ok(more.some((a) => /not checked yet/.test(a.description)));
    assert.ok(more.every((a) => !('imported' in a)));
  });
});
