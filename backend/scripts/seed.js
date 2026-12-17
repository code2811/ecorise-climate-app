// Demo data for local testing and the capstone presentation.
// WARNING: wipes users, farmers, advisories and practice logs first.
// Run: npm run seed   (all names are made up)
require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');
const Farmer = require('../models/Farmer');
const Advisory = require('../models/Advisory');
const PracticeLog = require('../models/PracticeLog');
const { generateRecommendations } = require('../services/rules');
const { fallbackSummary } = require('../services/llm');

const PASSWORD = process.env.SEED_PASSWORD || 'EcoRise2027!';
const COOP = 'Bumbogo Farmers Cooperative';
const SECTOR = 'Bumbogo';

const FIRST_F = ['Uwase', 'Mukamana', 'Ingabire', 'Uwimana', 'Mukeshimana', 'Nyirahabimana', 'Umutoni', 'Kayitesi', 'Mukandayisenga', 'Uwera'];
const FIRST_M = ['Habimana', 'Niyonzima', 'Nsengimana', 'Hakizimana', 'Mugisha', 'Ndayisaba', 'Bizimana', 'Twagirayezu', 'Nshimiyimana', 'Munyaneza'];
const LAST = ['Jeanne', 'Claudine', 'Marie', 'Grace', 'Alice', 'Jean', 'Eric', 'Patrick', 'Emmanuel', 'Innocent'];
const VILLAGES = ['Nyagasozi', 'Kinyaga', 'Mvuzo', 'Kabuga', 'Gasagara'];
const CROP_SETS = [['maize', 'beans'], ['beans'], ['irish_potato'], ['maize'], ['beans', 'irish_potato']];

// Simple deterministic "random" so the demo looks the same every time.
let seed = 42;
const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const pickOne = (arr) => arr[Math.floor(rand() * arr.length)];
const daysAgo = (n) => new Date(Date.now() - n * 86400000);

const FORECASTS = [
  { available: true, days: 7, totalRainMm: 85, heavyRainDays: 2, dryDays: 1, maxTempC: 26, source: 'demo' },
  { available: true, days: 7, totalRainMm: 4, heavyRainDays: 0, dryDays: 6, maxTempC: 31, source: 'demo' },
  { available: true, days: 7, totalRainMm: 30, heavyRainDays: 0, dryDays: 3, maxTempC: 27, source: 'demo' },
];

async function run() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/ecorise');
  await Promise.all([User.deleteMany({}), Farmer.deleteMany({}), Advisory.deleteMany({}), PracticeLog.deleteMany({})]);

  const passwordHash = await User.hashPassword(PASSWORD);
  await User.create({ name: 'EcoRise Admin', email: 'admin@ecorise.rw', role: 'admin', passwordHash });
  await User.create({ name: 'Cooperative Lead', email: 'lead@ecorise.rw', role: 'coop_lead', cooperative: COOP, sector: SECTOR, passwordHash });
  const agents = await User.insertMany(
    ['Agent Aline', 'Agent Bosco', 'Agent Clarisse', 'Agent Didier', 'Agent Esther'].map((name, i) => ({
      name, email: `agent${i + 1}@ecorise.rw`, role: 'agent', cooperative: COOP, sector: SECTOR,
      phone: `+25078800000${i + 1}`, passwordHash,
    }))
  );

  let farmerCount = 0;
  for (const agent of agents) {
    for (let i = 0; i < 8; i += 1) {
      const female = rand() < 0.55;
      const farmer = await Farmer.create({
        fullName: `${pickOne(female ? FIRST_F : FIRST_M)} ${pickOne(LAST)}`,
        phone: `+2507${Math.floor(20000000 + rand() * 79999999)}`,
        gender: female ? 'female' : 'male',
        village: pickOne(VILLAGES),
        sector: SECTOR,
        cooperative: COOP,
        crops: pickOne(CROP_SETS),
        plotSizeHa: Math.round((0.2 + rand() * 0.7) * 100) / 100,
        agent: agent._id,
        consentGiven: true,
        consentDate: daysAgo(40),
      });
      farmerCount += 1;

      // One advisory ~4 weeks ago, then follow-up visit logs.
      const crop = farmer.crops[0];
      const forecast = pickOne(FORECASTS);
      const { season, signals, recommendations } = generateRecommendations({ crop, forecast, date: daysAgo(28) });
      const delivered = rand() < 0.9;
      const advisory = await Advisory.create({
        farmer: farmer._id, agent: agent._id, crop, sector: SECTOR, season, weather: forecast, signals,
        recommendations, ...fallbackSummary(recommendations),
        deliveredAt: delivered ? daysAgo(27) : undefined,
        feedbackRating: delivered && rand() < 0.7 ? pickOne([3, 4, 4, 5, 5]) : undefined,
        createdAt: daysAgo(28),
      });

      for (const r of recommendations.slice(0, 3)) {
        await PracticeLog.create({ farmer: farmer._id, agent: agent._id, advisory: advisory._id, practice: r.practice, status: 'recommended', visitDate: daysAgo(28) });
        if (rand() < 0.75) {
          const status = pickOne(['adopted', 'adopted', 'partially_adopted', 'not_adopted']);
          await PracticeLog.create({
            farmer: farmer._id, agent: agent._id, advisory: advisory._id, practice: r.practice, status,
            verified: status !== 'not_adopted' && rand() < 0.7, visitDate: daysAgo(Math.floor(3 + rand() * 18)),
          });
        }
      }
    }
  }

  console.log(`Seeded 1 admin, 1 cooperative lead, ${agents.length} agents, ${farmerCount} farmers.`);
  console.log(`Logins: admin@ecorise.rw, lead@ecorise.rw, agent1@ecorise.rw … agent5@ecorise.rw — password: ${PASSWORD}`);
  await mongoose.disconnect();
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
