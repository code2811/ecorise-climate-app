// Reference data for the pilot. Keep this small and reviewable:
// every practice and rule here should be checked by an agricultural
// extension expert before the pilot (Specific Objective 1).
// Kinyarwanda text is a first draft and needs a native-speaker review.

const ROLES = ['admin', 'agent', 'coop_lead'];

const CROPS = {
  maize: { en: 'Maize', rw: 'Ibigori' },
  beans: { en: 'Beans', rw: 'Ibishyimbo' },
  irish_potato: { en: 'Irish potato', rw: 'Ibirayi' },
  cassava: { en: 'Cassava', rw: 'Imyumbati' },
  sweet_potato: { en: 'Sweet potato', rw: 'Ibijumba' },
  sorghum: { en: 'Sorghum', rw: 'Amasaka' },
  banana: { en: 'Banana', rw: 'Urutoki' },
  soybean: { en: 'Soybean', rw: 'Soya' },
};

const PRACTICES = {
  mulching: { en: 'Mulching', rw: 'Gusasira' },
  water_harvesting: { en: 'Rainwater harvesting', rw: "Gufata amazi y'imvura" },
  drainage_trenches: { en: 'Drainage & anti-erosion trenches', rw: "Imirwanyasuri n'imiyoboro y'amazi" },
  agroforestry: { en: 'Agroforestry (trees on farm)', rw: "Gutera ibiti bivangwa n'imyaka" },
  intercropping: { en: 'Intercropping', rw: 'Kuvanga imyaka' },
  planting_timing: { en: 'Adjusted planting date', rw: 'Guhindura igihe cyo gutera' },
  improved_seed: { en: 'Certified tolerant seed', rw: 'Imbuto zemewe zihanganira ibihe' },
  compost: { en: 'Compost / organic manure', rw: "Ifumbire y'imborera" },
  ridging: { en: 'Earthing up / ridging', rw: 'Kurunda' },
  crop_monitoring: { en: 'Regular crop & disease checks', rw: "Kugenzura ibihingwa n'indwara" },
};

const PRACTICE_STATUSES = ['recommended', 'adopted', 'partially_adopted', 'not_adopted'];

// Languages farmers can choose when they join by SMS.
const LANGUAGES = { rw: 'Kinyarwanda', en: 'English' };

// Cooperative that farmers who join by SMS belong to during the pilot.
const PILOT_COOPERATIVE = process.env.PILOT_COOPERATIVE || 'Bumbogo Farmers Cooperative';

// Approximate sector centre points, used only to fetch a weather forecast.
// Add or correct sectors for the real pilot site.
const SECTORS = {
  Bumbogo: { district: 'Gasabo', lat: -1.88, lon: 30.15 },
  Kigabiro: { district: 'Rwamagana', lat: -1.95, lon: 30.43 },
  Muhazi: { district: 'Rwamagana', lat: -1.87, lon: 30.38 },
  Muhoza: { district: 'Musanze', lat: -1.5, lon: 29.63 },
  Ngoma: { district: 'Huye', lat: -2.6, lon: 29.74 },
};

module.exports = { ROLES, CROPS, PRACTICES, PRACTICE_STATUSES, SECTORS, LANGUAGES, PILOT_COOPERATIVE };
