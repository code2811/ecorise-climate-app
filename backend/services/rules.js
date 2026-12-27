// Rule-based advisory engine.
// Input: a crop, a 7-day forecast summary and a date.
// Output: weather signals + a ranked list of practice recommendations,
// each with a reason and an action in English and Kinyarwanda.
// Pure function: no database or network, so it is easy to test and review.

const { CROPS } = require('../config/catalog');

const THRESHOLDS = {
  heavyDayMm: 20, // a day with >= 20 mm counts as heavy rain
  wetWeekMm: 60, // >= 60 mm over the forecast window = wet week
  dryWeekMm: 10, // < 10 mm over the window = dry week
  dryDays: 5, // >= 5 days under 1 mm
  hotC: 30, // max temperature at or above 30 °C
};

// Rwanda's agricultural seasons (approximate):
// A: Sep–Jan (planting Sep–Oct), B: Feb–Jun (planting Feb–Mar), C: Jun–Aug (dry / marshland)
function getSeason(date = new Date()) {
  const m = date.getMonth() + 1;
  if (m >= 9 || m === 1) return { code: 'A', plantingWindow: m === 9 || m === 10 };
  if (m >= 2 && m <= 5) return { code: 'B', plantingWindow: m === 2 || m === 3 };
  return { code: 'C', plantingWindow: false };
}

function getSignals(forecast) {
  if (!forecast || forecast.available === false) return [];
  const s = [];
  if (forecast.totalRainMm >= THRESHOLDS.wetWeekMm || forecast.heavyRainDays >= 2) s.push('heavy_rain');
  if (forecast.totalRainMm < THRESHOLDS.dryWeekMm && forecast.dryDays >= THRESHOLDS.dryDays) s.push('dry_spell');
  if (forecast.maxTempC >= THRESHOLDS.hotC) s.push('heat');
  return s;
}

const TEXT = {
  drainage_trenches: {
    reason: 'Heavy rain is forecast this week.',
    en: 'Clear drainage channels and dig or repair anti-erosion trenches before the rain.',
    rw: "Sukura imiyoboro y'amazi kandi ucukure cyangwa usane imirwanyasuri mbere y'imvura.",
  },
  mulching_dry: {
    reason: 'A dry spell is forecast.',
    en: 'Cover the soil around plants with crop residues or grass to keep moisture in.',
    rw: "Sasira ubutaka hafi y'ibihingwa ukoresheje ibisigazwa by'imyaka cyangwa ibyatsi kugira ngo bugumane ubuhehere.",
  },
  mulching_heat: {
    reason: 'High temperatures are forecast.',
    en: 'Mulch the soil to keep it cool and reduce water loss.',
    rw: 'Sasira ubutaka kugira ngo bugumane ubukonje kandi amazi adakama vuba.',
  },
  water_harvesting: {
    reason: 'Little rain is expected.',
    en: 'Collect and store rainwater (tanks, small ponds) for dry days.',
    rw: "Fata kandi ubike amazi y'imvura (ibigega, ibyuzi bito) uzayakoreshe mu minsi y'izuba.",
  },
  planting_timing: {
    reason: 'It is planting time but rains are not yet steady.',
    en: 'Wait until the soil is properly moist before planting.',
    rw: 'Tegereza ko ubutaka bugira ubuhehere buhagije mbere yo gutera.',
  },
  crop_monitoring_blight: {
    reason: 'Wet weather raises the risk of potato late blight.',
    en: 'Check leaves every 2–3 days and ask your agent about approved treatment if you see dark patches.',
    rw: "Genzura amababi buri minsi 2–3, kandi ubaze umujyanama ku muti wemewe nubona amabara yijimye.",
  },
  ridging: {
    reason: 'Ridges protect potato tubers and drain excess water.',
    en: 'Earth up potato ridges so tubers stay covered and water drains away.',
    rw: 'Rundira ibirayi kugira ngo ibinyabijumba bitwikirwe kandi amazi arenze atembe.',
  },
  intercropping: {
    reason: 'Mixing crops protects soil and spreads risk.',
    en: 'Intercrop maize with beans to cover the soil and reduce the risk of losing everything.',
    rw: "Vanga ibigori n'ibishyimbo kugira ngo ubutaka butwikirwe kandi ugabanye ibyago byo guhomba.",
  },
  compost: {
    reason: 'Organic matter helps soil hold water.',
    en: 'Add compost or manure at planting to help the soil hold water and nutrients.',
    rw: "Shyira ifumbire y'imborera igihe cyo gutera kugira ngo ubutaka bubike amazi n'intungamubiri.",
  },
  improved_seed: {
    reason: 'Tolerant varieties cope better with weather shocks.',
    en: 'Use certified seed of tolerant varieties from the cooperative or an agro-dealer.',
    rw: "Koresha imbuto zemewe zihanganira ibihe, uzikure kuri koperative cyangwa ku mucuruzi w'inyongeramusaruro.",
  },
  clean_cuttings: {
    reason: 'Diseased cuttings spread cassava diseases to the whole field.',
    en: 'Plant clean, disease-free cassava cuttings from a trusted source.',
    rw: "Tera ibiti by'imyumbati bitarwaye, ubikuye ahantu hizewe.",
  },
  sweet_potato_ridges: {
    reason: 'Ridges and mounds drain water and help roots grow.',
    en: 'Plant sweet potato vines on ridges or mounds so extra water drains away.',
    rw: "Tera imigozi y'ibijumba ku mitabo cyangwa ku birundo kugira ngo amazi arenze atembe.",
  },
  sorghum_intercrop: {
    reason: 'Mixing crops protects soil and spreads risk.',
    en: 'Intercrop sorghum with beans or soybean to cover and feed the soil.',
    rw: "Vanga amasaka n'ibishyimbo cyangwa soya kugira ngo ubutaka butwikirwe kandi bugire ifumbire.",
  },
  banana_mulch: {
    reason: 'Bananas need steady soil moisture.',
    en: 'Mulch around banana plants with dry leaves and crop residues to keep the soil moist.',
    rw: "Sasira hafi y'insina ukoresheje ibibabi byumye n'ibisigazwa by'imyaka kugira ngo ubutaka bugumane ubuhehere.",
  },
  agroforestry: {
    reason: 'Trees reduce erosion and give shade and fodder.',
    en: 'Plant trees on field boundaries (e.g. Grevillea, Calliandra) for shade, soil protection and fodder.',
    rw: "Tera ibiti ku mbibi z'umurima (nka Gereveriya, Kaliyandra) bitanga igicucu, birinda ubutaka kandi bigaburira amatungo.",
  },
};

const PRIORITY_ORDER = { high: 0, medium: 1, low: 2 };

function rec(practice, textKey, priority) {
  const t = TEXT[textKey];
  return { practice, priority, reason: t.reason, action_en: t.en, action_rw: t.rw };
}

function generateRecommendations({ crop, forecast, date = new Date() }) {
  if (!CROPS[crop]) throw new Error(`Unknown crop: ${crop}`);
  const season = getSeason(date);
  const signals = getSignals(forecast);
  const recs = [];

  // Weather-driven rules
  if (signals.includes('heavy_rain')) {
    recs.push(rec('drainage_trenches', 'drainage_trenches', 'high'));
    if (crop === 'irish_potato') recs.push(rec('crop_monitoring', 'crop_monitoring_blight', 'high'));
  }
  if (signals.includes('dry_spell')) {
    recs.push(rec('mulching', 'mulching_dry', 'high'));
    recs.push(rec('water_harvesting', 'water_harvesting', 'medium'));
    if (season.plantingWindow) recs.push(rec('planting_timing', 'planting_timing', 'high'));
  } else if (signals.includes('heat')) {
    recs.push(rec('mulching', 'mulching_heat', 'medium'));
  }

  // Crop-specific good practice
  if (crop === 'maize') recs.push(rec('intercropping', 'intercropping', 'medium'));
  if (crop === 'beans') recs.push(rec('compost', 'compost', 'medium'));
  if (crop === 'irish_potato') {
    recs.push(rec('ridging', 'ridging', signals.includes('heavy_rain') ? 'high' : 'medium'));
    recs.push(rec('improved_seed', 'improved_seed', 'low'));
  }
  if (crop === 'cassava') recs.push(rec('improved_seed', 'clean_cuttings', 'medium'));
  if (crop === 'sweet_potato') recs.push(rec('ridging', 'sweet_potato_ridges', signals.includes('heavy_rain') ? 'high' : 'medium'));
  if (crop === 'sorghum') recs.push(rec('intercropping', 'sorghum_intercrop', 'medium'));
  if (crop === 'banana') recs.push(rec('mulching', 'banana_mulch', 'medium'));
  if (crop === 'soybean') recs.push(rec('compost', 'compost', 'medium'));

  // Long-term resilience practice, always offered last
  recs.push(rec('agroforestry', 'agroforestry', 'low'));

  // De-duplicate by practice (keep the first, highest-priority entry)
  const seen = new Set();
  const unique = recs.filter((r) => (seen.has(r.practice) ? false : seen.add(r.practice)));
  unique.sort((a, b) => PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority]);

  return { season: season.code, signals, recommendations: unique.slice(0, 5) };
}

module.exports = { generateRecommendations, getSeason, getSignals, THRESHOLDS };
