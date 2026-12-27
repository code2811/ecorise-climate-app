// The SMS conversation as a pure function, so it is easy to test.
//
//   step(farmer, text) -> { updates, replies, action }
//
// farmer:  the farmer's current state (or null for a new number)
// updates: fields to save on the farmer (create it if new)
// replies: SMS texts to send back
// action:  extra work for the caller: send advice, log a practice, save a rating
const { T, CROP_KEYS, SECTOR_KEYS } = require('./texts');

const STOP = ['STOP', 'HAGARIKA'];
const START = ['ECORISE', 'START', 'JOIN', 'TANGIRA'];
const ADVICE = ['ADVICE', 'INAMA'];
const HELP = ['HELP', 'UBUFASHA'];
const YES = ['YES', 'YEGO'];
const NO = ['NO', 'OYA'];
const ADOPTION = { 1: 'adopted', 2: 'partially_adopted', 3: 'not_adopted' };

const clean = (text) => String(text || '').trim().toUpperCase().replace(/\s+/g, ' ');

// "1", "1,2", "1 3" -> [1, 2] (unique, in range), else null
function numbers(text, max) {
  if (!/^[\d ,]+$/.test(text)) return null;
  const list = [...new Set(text.split(/[ ,]+/).filter(Boolean).map(Number))];
  return list.length && list.every((n) => Number.isInteger(n) && n >= 1 && n <= max) ? list : null;
}

function step(farmer, rawText) {
  const text = clean(rawText);
  const lang = farmer?.language || 'en';
  const say = (key) => T[key][lang]();

  // New number: start sign-up, whatever they sent.
  if (!farmer) {
    return {
      updates: { status: 'pending', smsStep: 'language', source: 'sms' },
      replies: [T.welcome()],
      action: null,
    };
  }

  if (STOP.includes(text)) {
    return { updates: { status: 'stopped', pending: null }, replies: [say('stopped')], action: null };
  }

  if (farmer.status === 'stopped') {
    if (!START.includes(text)) return { updates: {}, replies: [], action: null };
    if (farmer.consentGiven && farmer.smsStep === 'done') {
      return { updates: { status: 'active' }, replies: [say('restarted')], action: null };
    }
    return { updates: { status: 'pending', smsStep: 'language' }, replies: [T.welcome()], action: null };
  }

  // Sign-up questions
  if (farmer.status === 'pending') {
    switch (farmer.smsStep) {
      case 'language': {
        const chosen = { 1: 'rw', 2: 'en' }[text];
        if (!chosen) return { updates: {}, replies: [T.welcome()], action: null };
        return { updates: { language: chosen, smsStep: 'crop' }, replies: [T.askCrop[chosen]()], action: null };
      }
      case 'crop': {
        const picked = numbers(text, CROP_KEYS.length);
        if (!picked) return { updates: {}, replies: [`${say('notUnderstood')} ${T.askCrop[lang]()}`], action: null };
        return {
          updates: { crops: picked.map((n) => CROP_KEYS[n - 1]), smsStep: 'sector' },
          replies: [T.askSector[lang]()],
          action: null,
        };
      }
      case 'sector': {
        // A number from the list, or the sector's name ("Muhazi")
        const picked = numbers(text, SECTOR_KEYS.length);
        const byName = SECTOR_KEYS.find((s) => s.toUpperCase() === text);
        const sector = byName || (picked && picked.length === 1 ? SECTOR_KEYS[picked[0] - 1] : null);
        if (!sector) {
          return { updates: {}, replies: [`${say('notUnderstood')} ${T.askSector[lang]()}`], action: null };
        }
        return { updates: { sector, smsStep: 'consent' }, replies: [say('askConsent')], action: null };
      }
      case 'consent':
      default: {
        if (YES.includes(text)) {
          return {
            updates: { status: 'active', smsStep: 'done', consentGiven: true, consentDate: new Date() },
            replies: [say('joined')],
            action: { type: 'sendAdvice' },
          };
        }
        if (NO.includes(text)) {
          return { updates: { status: 'stopped' }, replies: [say('declined')], action: null };
        }
        return { updates: {}, replies: [`${say('notUnderstood')} ${say('askConsent')}`], action: null };
      }
    }
  }

  // Active farmer
  const pending = farmer.pending || {};
  if (pending.type === 'adoption' && ADOPTION[text]) {
    return {
      updates: { pending: { ...pending, type: 'rating' } },
      replies: [say('askRating')],
      action: { type: 'logPractice', status: ADOPTION[text], practice: pending.practice, advisory: pending.advisory },
    };
  }
  if (pending.type === 'rating' && /^[1-5]$/.test(text)) {
    return {
      updates: { pending: null },
      replies: [say('thanksRating')],
      action: { type: 'rate', rating: Number(text), advisory: pending.advisory },
    };
  }
  if (ADVICE.includes(text)) return { updates: {}, replies: [], action: { type: 'sendAdvice' } };
  if (START.includes(text) || HELP.includes(text)) return { updates: {}, replies: [say('help')], action: null };

  return { updates: {}, replies: [`${say('notUnderstood')} ${say('help')}`], action: null };
}

// "0788 123 456", "250788123456", "+250 788..." -> "+250788123456"
function normalizePhone(raw) {
  const digits = String(raw || '').replace(/[^\d+]/g, '');
  if (/^\+\d{9,15}$/.test(digits)) return digits;
  if (/^2507\d{8}$/.test(digits)) return `+${digits}`;
  if (/^07\d{8}$/.test(digits)) return `+25${digits}`;
  return null;
}

module.exports = { step, normalizePhone, numbers };
