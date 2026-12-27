// Handles one incoming SMS: store it, run the conversation, save changes,
// do the follow-up work and send the replies.
const Farmer = require('../../models/Farmer');
const PracticeLog = require('../../models/PracticeLog');
const Advisory = require('../../models/Advisory');
const SmsMessage = require('../../models/SmsMessage');
const { PILOT_COOPERATIVE } = require('../../config/catalog');
const { step, normalizePhone } = require('./conversation');
const { sendSms } = require('./provider');
const { sendAdviceSms } = require('../advice');

async function handleInbound({ from, text, simulate = false }) {
  const phone = normalizePhone(from);
  if (!phone) throw Object.assign(new Error('Invalid phone number'), { status: 400 });
  const body = String(text || '').slice(0, 1600);

  let farmer = await Farmer.findOne({ phone });
  await SmsMessage.create({ direction: 'in', phone, text: body || '(empty)', farmer: farmer?._id, status: 'received' });

  const { updates, replies, action } = step(farmer ? farmer.toObject() : null, body);

  if (!farmer) {
    farmer = new Farmer({ phone, cooperative: PILOT_COOPERATIVE, ...updates });
  } else {
    Object.entries(updates).forEach(([key, value]) => farmer.set(key, value === null ? undefined : value));
  }
  await farmer.save();
  await SmsMessage.updateMany({ phone, farmer: { $exists: false } }, { farmer: farmer._id });

  const sent = [];
  for (const reply of replies) sent.push(await sendSms({ phone, text: reply, farmer, simulate }));

  if (action?.type === 'sendAdvice') {
    const { message } = await sendAdviceSms(farmer, { simulate });
    sent.push(message);
  } else if (action?.type === 'logPractice' && action.practice) {
    await PracticeLog.create({
      farmer: farmer._id, agent: farmer.agent, advisory: action.advisory, practice: action.practice,
      status: action.status, verified: false, source: 'sms',
    });
  } else if (action?.type === 'rate' && action.advisory) {
    await Advisory.updateOne({ _id: action.advisory, farmer: farmer._id }, { feedbackRating: action.rating });
  }

  return { farmer, replies: sent };
}

module.exports = { handleInbound };
