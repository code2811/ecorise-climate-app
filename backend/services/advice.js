// Creates an advisory for one farmer + crop (forecast -> rules -> optional AI wording),
// starts tracking the recommended practices, and can send it by SMS.
const Advisory = require('../models/Advisory');
const PracticeLog = require('../models/PracticeLog');
const { CROPS } = require('../config/catalog');
const { generateRecommendations } = require('./rules');
const { getForecast } = require('./weather');
const { summarize } = require('./llm');
const { adviceMessage } = require('./sms/texts');
const { sendSms } = require('./sms/provider');

async function createAdvisory(farmer, crop, { channel = 'web' } = {}) {
  const weather = await getForecast(farmer.sector);
  const { season, signals, recommendations } = generateRecommendations({ crop, forecast: weather });
  const summary = channel === 'web'
    ? await summarize({ cropName: CROPS[crop].en, recommendations })
    : { generatedBy: 'rules' };

  const agentId = farmer.agent?._id || farmer.agent;
  const advisory = await Advisory.create({
    farmer: farmer._id, agent: agentId, crop, sector: farmer.sector, channel,
    season, weather, signals, recommendations, ...summary,
  });

  // Track each recommended practice the farmer is not tracked for yet,
  // without overwriting an existing status (e.g. already "adopted").
  const existing = await PracticeLog.distinct('practice', { farmer: farmer._id });
  const fresh = recommendations.filter((r) => !existing.includes(r.practice));
  if (fresh.length) {
    await PracticeLog.insertMany(fresh.map((r) => ({
      farmer: farmer._id, agent: agentId, advisory: advisory._id, practice: r.practice, status: 'recommended', source: channel,
    })));
  }
  return advisory;
}

// Rotate through the farmer's crops week by week, so each crop gets advice.
function nextCrop(farmer) {
  const crops = farmer.crops || [];
  if (!crops.length) return null;
  const week = Math.floor(Date.now() / (7 * 86400000));
  return crops[week % crops.length];
}

// Send the top recommendation by SMS and remember the follow-up question.
async function sendAdviceSms(farmer, { crop, advisory, simulate = false } = {}) {
  if (!farmer.phone || farmer.status !== 'active') throw new Error('Farmer is not signed up for SMS');
  const chosenCrop = crop || nextCrop(farmer);
  const adv = advisory || (await createAdvisory(farmer, chosenCrop, { channel: 'sms' }));
  const top = adv.recommendations[0];
  const text = adviceMessage({
    lang: farmer.language || 'rw', crop: adv.crop, signals: adv.signals, weather: adv.weather, recommendation: top,
  });
  const message = await sendSms({ phone: farmer.phone, text, farmer, simulate });
  if (message.status !== 'failed') {
    adv.deliveredAt = adv.deliveredAt || new Date();
    await adv.save();
  }
  farmer.pending = { type: 'adoption', practice: top.practice, advisory: adv._id };
  farmer.lastAdviceAt = new Date();
  await farmer.save();
  return { advisory: adv, message };
}

module.exports = { createAdvisory, sendAdviceSms, nextCrop };
