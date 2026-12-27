// Demo data for local testing and the capstone presentation.
// WARNING: wipes users, farmers, advisories, practice logs and SMS messages first.
// Run: npm run seed   (all names and numbers are made up)
require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');
const Farmer = require('../models/Farmer');
const Advisory = require('../models/Advisory');
const PracticeLog = require('../models/PracticeLog');
const SmsMessage = require('../models/SmsMessage');
const { PILOT_COOPERATIVE } = require('../config/catalog');
const { generateRecommendations } = require('../services/rules');
const { adviceMessage, T } = require('../services/sms/texts');

const PASSWORD = process.env.SEED_PASSWORD || 'EcoRise2027!';
const SECTOR = 'Bumbogo';

const FIRST_F = ['Uwase', 'Mukamana', 'Ingabire', 'Uwimana', 'Mukeshimana', 'Nyirahabimana', 'Umutoni', 'Kayitesi', 'Mukandayisenga', 'Uwera'];
const FIRST_M = ['Habimana', 'Niyonzima', 'Nsengimana', 'Hakizimana', 'Mugisha', 'Ndayisaba', 'Bizimana', 'Twagirayezu', 'Nshimiyimana', 'Munyaneza'];
const LAST = ['Jeanne', 'Claudine', 'Marie', 'Grace', 'Alice', 'Jean', 'Eric', 'Patrick', 'Emmanuel', 'Innocent'];
const VILLAGES = ['Nyagasozi', 'Kinyaga', 'Mvuzo', 'Kabuga', 'Gasagara'];
const CROP_SETS = [['maize', 'beans'], ['beans'], ['irish_potato'], ['maize'], ['beans', 'irish_potato']];
const STATUS_BY_REPLY = { 1: 'adopted', 2: 'partially_adopted', 3: 'not_adopted' };

// Simple deterministic "random" so the demo looks the same every time.
let seed = 42;
const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const pickOne = (arr) => arr[Math.floor(rand() * arr.length)];
const daysAgo = (n, minutes = 0) => new Date(Date.now() - n * 86400000 + minutes * 60000);

const FORECASTS = [
  { available: true, days: 7, totalRainMm: 85, heavyRainDays: 2, dryDays: 1, maxTempC: 26, source: 'demo' },
  { available: true, days: 7, totalRainMm: 4, heavyRainDays: 0, dryDays: 6, maxTempC: 31, source: 'demo' },
  { available: true, days: 7, totalRainMm: 30, heavyRainDays: 0, dryDays: 3, maxTempC: 27, source: 'demo' },
];

async function sms(direction, phone, text, farmer, at) {
  return SmsMessage.create({ direction, phone, text, farmer, status: direction === 'in' ? 'received' : 'simulated', createdAt: at, updatedAt: at });
}

async function run() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/ecorise');
  await Promise.all([User.deleteMany({}), Farmer.deleteMany({}), Advisory.deleteMany({}), PracticeLog.deleteMany({}), SmsMessage.deleteMany({})]);

  const passwordHash = await User.hashPassword(PASSWORD);
  await User.create({ name: 'EcoRise Admin', email: 'admin@ecorise.rw', role: 'admin', passwordHash });
  await User.create({ name: 'Cooperative Lead', email: 'lead@ecorise.rw', role: 'coop_lead', cooperative: PILOT_COOPERATIVE, sector: SECTOR, passwordHash });

  let count = 0;
  for (let i = 0; i < 40; i += 1) {
    const female = rand() < 0.55;
    const lang = rand() < 0.8 ? 'rw' : 'en';
    const phone = `+25078${String(8100000 + i * 137).padStart(7, '0')}`;
    const joined = 20 + Math.floor(rand() * 10);
    const farmer = await Farmer.create({
      fullName: `${pickOne(female ? FIRST_F : FIRST_M)} ${pickOne(LAST)}`,
      phone,
      gender: female ? 'female' : 'male',
      village: pickOne(VILLAGES),
      sector: SECTOR,
      cooperative: PILOT_COOPERATIVE,
      crops: pickOne(CROP_SETS),
      plotSizeHa: Math.round((0.2 + rand() * 0.7) * 100) / 100,
      language: lang,
      source: 'sms',
      status: 'active',
      smsStep: 'done',
      consentGiven: true,
      consentDate: daysAgo(joined),
    });
    count += 1;

    // Sign-up conversation
    await sms('in', phone, 'ECORISE', farmer._id, daysAgo(joined));
    await sms('out', phone, T.welcome(), farmer._id, daysAgo(joined, 1));
    await sms('in', phone, lang === 'rw' ? '1' : '2', farmer._id, daysAgo(joined, 2));
    await sms('out', phone, T.askCrop[lang](), farmer._id, daysAgo(joined, 2));
    await sms('in', phone, '1', farmer._id, daysAgo(joined, 3));
    await sms('out', phone, T.askSector[lang](), farmer._id, daysAgo(joined, 3));
    await sms('in', phone, '1', farmer._id, daysAgo(joined, 4));
    await sms('out', phone, T.askConsent[lang](), farmer._id, daysAgo(joined, 4));
    await sms('in', phone, lang === 'rw' ? 'YEGO' : 'YES', farmer._id, daysAgo(joined, 5));
    await sms('out', phone, T.joined[lang](), farmer._id, daysAgo(joined, 5));

    // Two weeks of advice, each with a possible reply and rating
    for (const week of [14, 7]) {
      const crop = farmer.crops[0];
      const forecast = pickOne(FORECASTS);
      const { season, signals, recommendations } = generateRecommendations({ crop, forecast, date: daysAgo(week) });
      const top = recommendations[0];
      const advisory = await Advisory.create({
        farmer: farmer._id, crop, sector: SECTOR, season, weather: forecast, signals, recommendations,
        channel: 'sms', generatedBy: 'rules', deliveredAt: daysAgo(week), createdAt: daysAgo(week),
      });
      await sms('out', phone, adviceMessage({ lang, crop, signals, weather: forecast, recommendation: top }), farmer._id, daysAgo(week));
      if (!(await PracticeLog.exists({ farmer: farmer._id, practice: top.practice }))) {
        await PracticeLog.create({ farmer: farmer._id, advisory: advisory._id, practice: top.practice, status: 'recommended', source: 'sms', visitDate: daysAgo(week) });
      }
      if (rand() < 0.75) {
        const reply = pickOne([1, 1, 2, 3]);
        await sms('in', phone, String(reply), farmer._id, daysAgo(week - 1));
        await PracticeLog.create({ farmer: farmer._id, advisory: advisory._id, practice: top.practice, status: STATUS_BY_REPLY[reply], source: 'sms', visitDate: daysAgo(week - 1) });
        await sms('out', phone, T.askRating[lang](), farmer._id, daysAgo(week - 1, 1));
        if (rand() < 0.8) {
          const rating = pickOne([3, 4, 4, 5, 5]);
          await sms('in', phone, String(rating), farmer._id, daysAgo(week - 1, 5));
          await sms('out', phone, T.thanksRating[lang](), farmer._id, daysAgo(week - 1, 6));
          advisory.feedbackRating = rating;
          await advisory.save();
        }
      }
    }
    farmer.lastAdviceAt = daysAgo(7);
    await farmer.save();
  }

  console.log(`Seeded 1 admin, 1 cooperative lead and ${count} farmers who joined by SMS.`);
  console.log(`Logins: admin@ecorise.rw, lead@ecorise.rw — password: ${PASSWORD}`);
  await mongoose.disconnect();
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
