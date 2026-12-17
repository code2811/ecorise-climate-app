// Optional: turn the rule-based recommendations into a short message the
// agent can read to the farmer. The model may only rephrase what the rules
// produced; it must not add practices, chemicals or numbers.
// If no API key is set, or the call fails, we fall back to the rule text.
const axios = require('axios');

function fallbackSummary(recommendations) {
  return {
    summary_en: recommendations.map((r) => `• ${r.action_en}`).join('\n'),
    summary_rw: recommendations.map((r) => `• ${r.action_rw}`).join('\n'),
    generatedBy: 'rules',
  };
}

async function summarize({ cropName, recommendations }) {
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key || process.env.NODE_ENV === 'test') return fallbackSummary(recommendations);

  const prompt = [
    `You help a field agent in Rwanda explain advice to a smallholder farmer growing ${cropName}.`,
    'Rewrite ONLY the advice below as a short, friendly message (max 80 words per language).',
    'Do not add any new practice, product, chemical, dose or number.',
    'Reply with JSON only: {"summary_en": "...", "summary_rw": "..."} (summary_rw in Kinyarwanda).',
    '',
    ...recommendations.map((r) => `- ${r.action_en}`),
  ].join('\n');

  try {
    const { data } = await axios.post(
      'https://api.anthropic.com/v1/messages',
      {
        model: process.env.ANTHROPIC_MODEL || 'claude-haiku-5-5',
        max_tokens: 600,
        messages: [{ role: 'user', content: prompt }],
      },
      {
        headers: {
          'x-api-key': key,
          'anthropic-version': '2023-06-01',
          'content-type': 'application/json',
        },
        timeout: 20000,
      }
    );
    const text = data.content?.[0]?.text || '';
    const parsed = JSON.parse(text.slice(text.indexOf('{'), text.lastIndexOf('}') + 1));
    if (!parsed.summary_en || !parsed.summary_rw) throw new Error('Incomplete AI response');
    return { summary_en: parsed.summary_en, summary_rw: parsed.summary_rw, generatedBy: 'rules+llm' };
  } catch (err) {
    console.warn(`AI summary failed, using rule text: ${err.message}`);
    return fallbackSummary(recommendations);
  }
}

module.exports = { summarize, fallbackSummary };
