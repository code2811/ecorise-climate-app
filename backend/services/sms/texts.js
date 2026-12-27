// Every SMS EcoRise sends, in Kinyarwanda and English.
// The Kinyarwanda is a first draft and needs a native-speaker review.
const { CROPS, SECTORS } = require('../../config/catalog');

const CROP_KEYS = Object.keys(CROPS);
const SECTOR_KEYS = Object.keys(SECTORS);

const numbered = (items) => items.map((label, i) => `${i + 1} ${label}`).join('\n');

const T = {
  welcome: () =>
    'Murakaza neza kuri EcoRise! Welcome to EcoRise!\nHitamo ururimi / Choose a language:\n1 Kinyarwanda\n2 English',
  askCrop: {
    rw: () => `Uhinga iki? Subiza nimero (urugero: 1 cyangwa 1,2):\n${numbered(CROP_KEYS.map((c) => CROPS[c].rw))}`,
    en: () => `What do you grow? Reply with numbers (e.g. 1 or 1,2):\n${numbered(CROP_KEYS.map((c) => CROPS[c].en))}`,
  },
  askSector: {
    rw: () => `Uri mu wuhe murenge? Subiza nimero:\n${numbered(SECTOR_KEYS)}`,
    en: () => `Which sector are you in? Reply with a number:\n${numbered(SECTOR_KEYS)}`,
  },
  askConsent: {
    rw: () => 'EcoRise izajya ikoherereza inama z\u2019ubuhinzi buri cyumweru, zishingiye ku iteganyagihe. Nimero yawe izabikwa neza. Subiza YEGO niba wemeye, cyangwa OYA.',
    en: () => 'EcoRise will send you farming advice every week, based on the weather forecast. Your number will be kept safe. Reply YES to agree, or NO.',
  },
  joined: {
    rw: () => 'Murakoze, mwiyandikishije! Ohereza INAMA igihe cyose ushaka inama, cyangwa HAGARIKA kugira ngo uhagarike ubutumwa.',
    en: () => 'Thank you, you are registered! Send ADVICE any time for advice, or STOP to stop messages.',
  },
  declined: {
    rw: () => 'Nta kibazo. Ohereza ECORISE nimuhindura igitekerezo.',
    en: () => 'No problem. Send ECORISE if you change your mind.',
  },
  stopped: {
    rw: () => 'Ntimuzongera kubona ubutumwa bwa EcoRise. Ohereza ECORISE kugira ngo mwongere mutangire.',
    en: () => 'You will no longer get EcoRise messages. Send ECORISE to start again.',
  },
  restarted: {
    rw: () => 'Murakaza neza nanone! Muzongera kubona inama buri cyumweru.',
    en: () => 'Welcome back! You will get weekly advice again.',
  },
  help: {
    rw: () => 'EcoRise: ohereza INAMA ubone inama, cyangwa HAGARIKA uhagarike ubutumwa.',
    en: () => 'EcoRise: send ADVICE for advice, or STOP to stop messages.',
  },
  notUnderstood: {
    rw: () => 'Ntitwabyumvise neza.',
    en: () => 'Sorry, we did not understand.',
  },
  askAdoption: {
    rw: () => 'Mwabikoze? Subiza 1 Yego, 2 Igice, 3 Ntibirakorwa.',
    en: () => 'Did you do it? Reply 1 Yes, 2 Partly, 3 Not yet.',
  },
  askRating: {
    rw: () => 'Murakoze! Izi nama zabafashije ku ruhe rugero? Subiza kuva 1 (gake) kugeza 5 (cyane).',
    en: () => 'Thank you! How useful was this advice? Reply 1 (not useful) to 5 (very useful).',
  },
  thanksRating: {
    rw: () => 'Murakoze ku gitekerezo cyanyu!',
    en: () => 'Thank you for your feedback!',
  },
  adviceIntro: {
    rw: (crop) => `EcoRise - ${CROPS[crop].rw}:`,
    en: (crop) => `EcoRise - ${CROPS[crop].en}:`,
  },
  signal: {
    heavy_rain: { rw: (mm) => `Imvura nyinshi iteganyijwe mu minsi 7 (mm ${mm}).`, en: (mm) => `Heavy rain expected in the next 7 days (${mm} mm).` },
    dry_spell: { rw: () => 'Izuba ryinshi riteganyijwe mu minsi 7.', en: () => 'A dry spell is expected in the next 7 days.' },
    heat: { rw: () => 'Ubushyuhe bwinshi buteganyijwe.', en: () => 'High temperatures are expected.' },
    none: { rw: () => 'Inama y\u2019iki cyumweru:', en: () => 'This week\u2019s advice:' },
  },
};

// The advice SMS: crop, weather signal, the top practice, and the follow-up question.
function adviceMessage({ lang, crop, signals = [], weather = {}, recommendation }) {
  const key = ['heavy_rain', 'dry_spell', 'heat'].find((s) => signals.includes(s)) || 'none';
  const action = lang === 'rw' ? recommendation.action_rw : recommendation.action_en;
  return [
    T.adviceIntro[lang](crop),
    T.signal[key][lang](Math.round(weather.totalRainMm || 0)),
    action,
    T.askAdoption[lang](),
  ].join(' ');
}

module.exports = { T, adviceMessage, CROP_KEYS, SECTOR_KEYS };
