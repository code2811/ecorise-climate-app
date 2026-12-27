// Sends an SMS and keeps a copy in the database.
// SMS_PROVIDER=africastalking sends real SMS (sandbox or live);
// anything else (or a simulated conversation) only stores the message,
// which the in-app phone simulator shows.
const axios = require('axios');
const SmsMessage = require('../../models/SmsMessage');

function atConfig() {
  const username = process.env.AT_USERNAME;
  const apiKey = process.env.AT_API_KEY;
  if (process.env.SMS_PROVIDER !== 'africastalking' || !username || !apiKey) return null;
  const host = username === 'sandbox' ? 'https://api.sandbox.africastalking.com' : 'https://api.africastalking.com';
  return { username, apiKey, url: `${host}/version1/messaging`, from: process.env.AT_SENDER_ID };
}

async function sendSms({ phone, text, farmer, simulate = false }) {
  const config = simulate ? null : atConfig();
  const record = { direction: 'out', phone, text, farmer: farmer?._id || farmer };

  if (!config) return SmsMessage.create({ ...record, status: 'simulated' });

  try {
    const body = new URLSearchParams({ username: config.username, to: phone, message: text });
    if (config.from) body.append('from', config.from);
    const { data } = await axios.post(config.url, body.toString(), {
      headers: { apiKey: config.apiKey, Accept: 'application/json', 'Content-Type': 'application/x-www-form-urlencoded' },
      timeout: 15000,
    });
    const recipient = data?.SMSMessageData?.Recipients?.[0];
    const ok = recipient && /success/i.test(recipient.status);
    return SmsMessage.create({
      ...record,
      status: ok ? 'sent' : 'failed',
      providerId: recipient?.messageId,
      error: ok ? undefined : recipient?.status || data?.SMSMessageData?.Message,
    });
  } catch (err) {
    console.warn(`SMS to ${phone} failed: ${err.message}`);
    return SmsMessage.create({ ...record, status: 'failed', error: err.message.slice(0, 200) });
  }
}

const smsMode = () => (atConfig() ? `africastalking${process.env.AT_USERNAME === 'sandbox' ? ' (sandbox)' : ''}` : 'simulator only');

module.exports = { sendSms, smsMode };
