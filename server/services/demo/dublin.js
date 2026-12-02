/**
 * Dublin demo places (offline demo mode). Base texts in French like the Paris data, with
 * English and Irish in `i18n` (Irish place names where one is in common use).
 * Sensory profiles and accessibility notes are indicative: the app tells users to check
 * with each venue. Phone numbers are left empty rather than guessed.
 */
import { DUBLIN_EXTRA_RAW } from './dublin-extra.js';

export const DUBLIN_CENTER = { lat: 53.3438, lng: -6.2546 };

const WEEKDAY_MORNINGS = { fr: 'En semaine, le matin', en: 'Weekday mornings', ga: 'Maidineacha i rith na seachtaine' };
const AT_OPENING = {
  fr: 'En semaine, à l’ouverture',
  en: 'Weekdays, at opening time',
  ga: 'I rith na seachtaine, ag am oscailte',
};
const DAILY = { fr: 'Tous les jours, horaires à vérifier en ligne', en: 'Daily; check times online', ga: 'Gach lá; seiceáil na hamanna ar líne' };
const DAYLIGHT = { fr: 'En journée', en: 'Daylight hours', ga: 'I rith an lae' };

/** Builds one place from per-language texts; French is the base. */
function place({ name, names = {}, texts, hours, calm, quiet, ...rest }) {
  const pick = (lang) => ({
    ...(names[lang] && { name: names[lang] }),
    description: texts[lang].description,
    accessibilityFeatures: texts[lang].features,
    openingHours: hours[lang],
    calmHours: calm[lang],
    ...(quiet && { quietSpace: quiet[lang] }),
  });
  const fr = pick('fr');
  return {
    name,
    ...rest,
    description: fr.description,
    accessibilityFeatures: fr.accessibilityFeatures,
    openingHours: fr.openingHours,
    phone: '',
    sensory: { ...rest.sensory, quietSpace: quiet?.fr ?? '', calmHours: calm.fr },
    i18n: { en: pick('en'), ga: pick('ga') },
  };
}

const level = (noise, crowd, light, smell) => ({ noise, crowd, light, smell });

export const DUBLIN = [
  place({
    name: 'National Gallery of Ireland',
    names: { ga: 'Gailearaí Náisiúnta na hÉireann' },
    category: 'culture',
    address: 'Merrion Square West, Dublin 2',
    lat: 53.3409,
    lng: -6.2525,
    priceRange: 'gratuit',
    bookingUrl: 'https://www.nationalgallery.ie',
    sensory: level('faible', 'modere', 'modere', 'faible'),
    hours: DAILY,
    calm: WEEKDAY_MORNINGS,
    texts: {
      fr: {
        description: 'Grande collection d’art irlandais et européen, entrée gratuite, avec un accès de plain-pied par Clare Street.',
        features: ['Entrée de plain-pied (Clare Street)', 'Ascenseurs', 'Toilettes adaptées'],
      },
      en: {
        description: 'Major collection of Irish and European art, free to enter, with step-free access from Clare Street.',
        features: ['Step-free entrance (Clare Street)', 'Lifts', 'Accessible toilets'],
      },
      ga: {
        description: 'Bailiúchán mór d’ealaín na hÉireann agus na hEorpa, saor in aisce, le rochtain gan chéimeanna ó Shráid an Chláir.',
        features: ['Bealach isteach gan chéimeanna (Sráid an Chláir)', 'Ardaitheoirí', 'Leithris inrochtana'],
      },
    },
  }),
  place({
    name: 'Chester Beatty',
    category: 'culture',
    address: 'Dublin Castle, Dame Street, Dublin 2',
    lat: 53.3424,
    lng: -6.2675,
    priceRange: 'gratuit',
    bookingUrl: 'https://chesterbeatty.ie',
    sensory: level('faible', 'faible', 'faible', 'faible'),
    hours: DAILY,
    calm: WEEKDAY_MORNINGS,
    quiet: { fr: 'le jardin sur le toit', en: 'the roof garden', ga: 'an gairdín ar an díon' },
    texts: {
      fr: {
        description: 'Manuscrits et livres rares du monde entier dans un musée calme et feutré, avec un jardin sur le toit.',
        features: ['Accès de plain-pied', 'Ascenseurs', 'Toilettes adaptées'],
      },
      en: {
        description: 'Rare manuscripts and books from around the world in a calm, softly lit museum with a roof garden.',
        features: ['Step-free access', 'Lifts', 'Accessible toilets'],
      },
      ga: {
        description: 'Lámhscríbhinní agus leabhair annamha ó gach cearn den domhan i músaem ciúin faoi sholas bog, le gairdín ar an díon.',
        features: ['Rochtain gan chéimeanna', 'Ardaitheoirí', 'Leithris inrochtana'],
      },
    },
  }),
  place({
    name: 'Dublin Castle',
    names: { ga: 'Caisleán Bhaile Átha Cliath' },
    category: 'patrimoine',
    address: 'Dame Street, Dublin 2',
    lat: 53.3429,
    lng: -6.2667,
    priceRange: 'petit',
    bookingUrl: 'https://www.dublincastle.ie',
    sensory: level('modere', 'eleve', 'modere', 'faible'),
    hours: DAILY,
    calm: AT_OPENING,
    quiet: {
      fr: 'le jardin Dubh Linn, derrière le château',
      en: 'the Dubh Linn Garden behind the castle',
      ga: 'Gairdín Dhuibhlinne taobh thiar den chaisleán',
    },
    texts: {
      fr: {
        description: 'Cœur historique de la ville : appartements d’apparat, cour pavée et jardins à l’arrière.',
        features: ['Ascenseur vers les appartements d’apparat', 'Toilettes adaptées', 'Cour pavée (inégale par endroits)'],
      },
      en: {
        description: 'The city’s historic heart: State Apartments, a cobbled courtyard and gardens behind.',
        features: ['Lift to the State Apartments', 'Accessible toilets', 'Cobbled courtyard (uneven in places)'],
      },
      ga: {
        description: 'Croí stairiúil na cathrach: Árasáin an Stáit, clós clochphábháilte agus gairdíní ar a chúl.',
        features: ['Ardaitheoir go hÁrasáin an Stáit', 'Leithris inrochtana', 'Clós clochphábháilte (míchothrom in áiteanna)'],
      },
    },
  }),
  place({
    name: 'St Stephen’s Green',
    names: { ga: 'Faiche Stiabhna' },
    category: 'nature',
    address: 'St Stephen’s Green, Dublin 2',
    lat: 53.3382,
    lng: -6.2591,
    priceRange: 'gratuit',
    bookingUrl: '',
    sensory: level('modere', 'modere', 'modere', 'faible'),
    hours: DAYLIGHT,
    calm: { fr: 'Tôt le matin', en: 'Early morning', ga: 'Go luath ar maidin' },
    quiet: {
      fr: 'les bancs près de l’étang, loin de l’entrée côté Grafton Street',
      en: 'benches by the pond, away from the Grafton Street gate',
      ga: 'binsí cois an locháin, i bhfad ó gheata Shráid Grafton',
    },
    texts: {
      fr: {
        description: 'Parc victorien en plein centre, avec un étang, des allées planes et beaucoup de bancs.',
        features: ['Allées planes', 'Plusieurs entrées', 'Nombreux bancs'],
      },
      en: {
        description: 'Victorian park in the city centre with a pond, level paths and plenty of benches.',
        features: ['Level paths', 'Several gates', 'Plenty of benches'],
      },
      ga: {
        description: 'Páirc Victeoiriach i lár na cathrach le lochán, cosáin réidhe agus go leor binsí.',
        features: ['Cosáin réidhe', 'Roinnt geataí', 'Go leor binsí'],
      },
    },
  }),
  place({
    name: 'Iveagh Gardens',
    names: { ga: 'Gairdíní Uíbh Eachach' },
    category: 'detente',
    address: 'Clonmel Street, Dublin 2',
    lat: 53.3353,
    lng: -6.2614,
    priceRange: 'gratuit',
    bookingUrl: '',
    sensory: level('faible', 'faible', 'faible', 'faible'),
    hours: DAYLIGHT,
    calm: { fr: 'En semaine', en: 'Weekdays', ga: 'I rith na seachtaine' },
    quiet: { fr: 'la roseraie', en: 'the rose garden', ga: 'an gairdín rós' },
    texts: {
      fr: {
        description: 'Jardin caché et paisible derrière St Stephen’s Green, avec une roseraie et une cascade.',
        features: ['Allées en gravier par endroits', 'Quelques pentes', 'Bancs'],
      },
      en: {
        description: 'A hidden, peaceful garden behind St Stephen’s Green, with a rose garden and a cascade.',
        features: ['Gravel paths in places', 'Some slopes', 'Benches'],
      },
      ga: {
        description: 'Gairdín folaithe síochánta taobh thiar d’Fhaiche Stiabhna, le gairdín rós agus eas.',
        features: ['Cosáin ghairbhéil in áiteanna', 'Roinnt fánaí', 'Binsí'],
      },
    },
  }),
  place({
    name: 'Merrion Square Park',
    names: { ga: 'Páirc Chearnóg Mhuirfean' },
    category: 'nature',
    address: 'Merrion Square, Dublin 2',
    lat: 53.3394,
    lng: -6.249,
    priceRange: 'gratuit',
    bookingUrl: '',
    sensory: level('faible', 'faible', 'modere', 'faible'),
    hours: DAYLIGHT,
    calm: WEEKDAY_MORNINGS,
    quiet: { fr: 'les bancs des pelouses intérieures', en: 'benches on the inner lawns', ga: 'binsí ar na faichí istigh' },
    texts: {
      fr: {
        description: 'Square géorgien calme entouré de maisons historiques, idéal pour une pause au vert.',
        features: ['Allées planes', 'Bancs', 'Plusieurs entrées'],
      },
      en: {
        description: 'Quiet Georgian square surrounded by historic houses, ideal for a green break.',
        features: ['Level paths', 'Benches', 'Several gates'],
      },
      ga: {
        description: 'Cearnóg Sheoirseach chiúin timpeallaithe ag tithe stairiúla, an-oiriúnach do shos glas.',
        features: ['Cosáin réidhe', 'Binsí', 'Roinnt geataí'],
      },
    },
  }),
  place({
    name: 'Dublin Zoo',
    names: { ga: 'Zú Bhaile Átha Cliath' },
    category: 'nature',
    address: 'Phoenix Park, Dublin 8',
    lat: 53.3562,
    lng: -6.3053,
    priceRange: 'moyen',
    bookingUrl: 'https://www.dublinzoo.ie',
    sensory: level('eleve', 'eleve', 'modere', 'eleve'),
    hours: DAILY,
    calm: {
      fr: 'En semaine, hors vacances scolaires',
      en: 'Weekdays, outside school holidays',
      ga: 'I rith na seachtaine, taobh amuigh de laethanta saoire scoile',
    },
    texts: {
      fr: {
        description: 'Grand zoo familial dans le Phoenix Park, avec de longues allées ; très fréquenté le week-end.',
        features: ['Allées sans marches', 'Toilettes adaptées', 'Quelques pentes raides'],
      },
      en: {
        description: 'Large family zoo in the Phoenix Park with long paths; very busy at weekends.',
        features: ['Step-free paths', 'Accessible toilets', 'Some steep slopes'],
      },
      ga: {
        description: 'Zú mór teaghlaigh i bPáirc an Fhionnuisce le cosáin fhada; an-ghnóthach ag an deireadh seachtaine.',
        features: ['Cosáin gan chéimeanna', 'Leithris inrochtana', 'Roinnt fánaí géara'],
      },
    },
  }),
  place({
    name: 'EPIC The Irish Emigration Museum',
    category: 'culture',
    address: 'CHQ Building, Custom House Quay, Dublin 1',
    lat: 53.3486,
    lng: -6.248,
    priceRange: 'moyen',
    bookingUrl: 'https://epicchq.com',
    sensory: level('modere', 'modere', 'eleve', 'faible'),
    hours: DAILY,
    calm: WEEKDAY_MORNINGS,
    texts: {
      fr: {
        description: 'Musée interactif de l’émigration irlandaise dans des voûtes du XIXe siècle, avec beaucoup d’écrans.',
        features: ['Accès de plain-pied', 'Ascenseur', 'Toilettes adaptées'],
      },
      en: {
        description: 'Interactive museum of Irish emigration in 19th-century vaults, with many screens.',
        features: ['Step-free access', 'Lift', 'Accessible toilets'],
      },
      ga: {
        description: 'Músaem idirghníomhach faoi imirce na hÉireann i boghtaí ón 19ú haois, le go leor scáileán.',
        features: ['Rochtain gan chéimeanna', 'Ardaitheoir', 'Leithris inrochtana'],
      },
    },
  }),
  place({
    name: 'Guinness Storehouse',
    category: 'gastronomie',
    address: 'St James’s Gate, Dublin 8',
    lat: 53.3419,
    lng: -6.2867,
    priceRange: 'eleve',
    bookingUrl: 'https://www.guinness-storehouse.com',
    sensory: level('eleve', 'eleve', 'modere', 'eleve'),
    hours: DAILY,
    calm: AT_OPENING,
    texts: {
      fr: {
        description: 'Visite de la brasserie sur sept étages jusqu’au Gravity Bar panoramique ; bruyant et bondé.',
        features: ['Ascenseurs à tous les étages', 'Toilettes adaptées', 'Gravity Bar accessible en fauteuil'],
      },
      en: {
        description: 'Seven-storey brewery visit up to the panoramic Gravity Bar; loud and crowded.',
        features: ['Lifts to every floor', 'Accessible toilets', 'Wheelchair access to the Gravity Bar'],
      },
      ga: {
        description: 'Cuairt ar an ngrúdlann ar sheacht n-urlár suas go dtí an Gravity Bar lánléargais; glórach agus plódaithe.',
        features: ['Ardaitheoirí go gach urlár', 'Leithris inrochtana', 'Rochtain chathaoir rothaí go dtí an Gravity Bar'],
      },
    },
  }),
  place({
    name: 'National Concert Hall',
    names: { ga: 'An Ceoláras Náisiúnta' },
    category: 'spectacles',
    address: 'Earlsfort Terrace, Dublin 2',
    lat: 53.3346,
    lng: -6.2584,
    priceRange: 'moyen',
    bookingUrl: 'https://www.nch.ie',
    sensory: level('eleve', 'modere', 'modere', 'faible'),
    hours: { fr: 'Selon la programmation', en: 'Depends on the programme', ga: 'Ag brath ar an gclár' },
    calm: {
      fr: 'En dehors des concerts',
      en: 'Outside performance times',
      ga: 'Taobh amuigh d’amanna léirithe',
    },
    texts: {
      fr: {
        description: 'Principale salle de concert d’Irlande, avec des places pour fauteuils roulants.',
        features: ['Places pour fauteuils roulants', 'Ascenseur', 'Toilettes adaptées'],
      },
      en: {
        description: 'Ireland’s main concert hall, with wheelchair spaces.',
        features: ['Wheelchair spaces', 'Lift', 'Accessible toilets'],
      },
      ga: {
        description: 'Príomhcheoláras na hÉireann, le spásanna do chathaoireacha rothaí.',
        features: ['Spásanna do chathaoireacha rothaí', 'Ardaitheoir', 'Leithris inrochtana'],
      },
    },
  }),
  place({
    name: 'Powerscourt Townhouse Centre',
    category: 'shopping',
    address: 'South William Street, Dublin 2',
    lat: 53.3423,
    lng: -6.2627,
    priceRange: 'gratuit',
    bookingUrl: 'https://www.powerscourtcentre.ie',
    sensory: level('modere', 'modere', 'modere', 'modere'),
    hours: DAILY,
    calm: WEEKDAY_MORNINGS,
    texts: {
      fr: {
        description: 'Ancien hôtel particulier géorgien transformé en galerie de boutiques et de cafés.',
        features: ['Ascenseur', 'Toilettes adaptées', 'Quelques marches entre les niveaux'],
      },
      en: {
        description: 'Georgian townhouse turned into a gallery of shops and cafés.',
        features: ['Lift', 'Accessible toilets', 'Some steps between levels'],
      },
      ga: {
        description: 'Teach baile Seoirseach atá anois ina ghailearaí siopaí agus caiféanna.',
        features: ['Ardaitheoir', 'Leithris inrochtana', 'Roinnt céimeanna idir leibhéil'],
      },
    },
  }),
];

/* ---------------------------------------------------------------- imported places */


/** Interest category of each source kind (same table as tools/import-places.mjs). */
const KIND_INTEREST = {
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

const KIND_LABELS = {
  museum: ['Musée', 'Museum', 'Músaem'],
  art_gallery: ['Galerie d’art', 'Art gallery', 'Gailearaí ealaíne'],
  library: ['Bibliothèque', 'Library', 'Leabharlann'],
  science_attraction: ['Lieu scientifique', 'Science attraction', 'Ionad eolaíochta'],
  historic_site: ['Site historique', 'Historic site', 'Láthair stairiúil'],
  castle: ['Château', 'Castle', 'Caisleán'],
  monument: ['Monument', 'Monument', 'Séadchomhartha'],
  park: ['Parc', 'Park', 'Páirc'],
  garden: ['Jardin', 'Garden', 'Gairdín'],
  beach: ['Plage', 'Beach', 'Trá'],
  nature_reserve: ['Réserve naturelle', 'Nature reserve', 'Tearmann dúlra'],
  national_park: ['Parc national', 'National park', 'Páirc náisiúnta'],
  zoo: ['Zoo', 'Zoo', 'Zú'],
  music_venue: ['Salle de concert', 'Music venue', 'Ionad ceoil'],
  theatre_venue: ['Théâtre', 'Theatre', 'Amharclann'],
  movie_theater: ['Cinéma', 'Cinema', 'Pictiúrlann'],
  swimming_pool: ['Piscine', 'Swimming pool', 'Linn snámha'],
  amusement_park: ['Parc d’attractions', 'Amusement park', 'Páirc spraoi'],
  shopping_mall: ['Centre commercial', 'Shopping centre', 'Ionad siopadóireachta'],
  farmers_market: ['Marché fermier', 'Farmers’ market', 'Margadh feirmeoirí'],
};

const NOT_CHECKED = {
  fr: 'Accessibilité et ambiance sensorielle pas encore vérifiées : renseignez-vous auprès du lieu.',
  en: 'Accessibility and sensory details not checked yet: ask the venue.',
  ga: 'Níl an inrochtaineacht ná an timpeallacht chéadfach seiceáilte fós: fiafraigh den ionad.',
};

/**
 * Places imported from the ireland-places-data repository (Overture Maps, Tailte Éireann).
 * No accessibility or sensory data: no `sensory` profile (the planner treats them as unknown)
 * and a description that says so.
 */
export const DUBLIN_EXTRA = DUBLIN_EXTRA_RAW.filter((p) => KIND_INTEREST[p.kind]).map((p) => {
  const [fr, en, ga] = KIND_LABELS[p.kind];
  const text = (label, lang) => ({ description: `${label}. ${NOT_CHECKED[lang]}`, accessibilityFeatures: [], openingHours: '' });
  return {
    name: p.name,
    category: KIND_INTEREST[p.kind],
    ...text(fr, 'fr'),
    address: p.address,
    lat: p.lat,
    lng: p.lng,
    priceRange: '',
    bookingUrl: p.website,
    phone: '',
    imported: true,
    i18n: { en: text(en, 'en'), ga: text(ga, 'ga') },
  };
});
