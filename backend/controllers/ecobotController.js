const axios = require('axios');

exports.chat = async (req, res) => {
  try {
    const { message, language } = req.body;

    const systemPrompt = language === 'kinyarwanda' 
      ? 'You are EcoBot, a helpful assistant that answers questions about climate change, farming, and environmental issues in Kinyarwanda and English for East African users.'
      : 'You are EcoBot, a helpful assistant that answers questions about climate change, farming, and environmental issues for East African users.';

    const response = await axios.post(
      'https://api.anthropic.com/v1/messages',
      {
        model: 'claude-3-5-sonnet-20241022',
        max_tokens: 1024,
        system: systemPrompt,
        messages: [{ role: 'user', content: message }]
      },
      {
        headers: {
          'x-api-key': process.env.ANTHROPIC_API_KEY,
          'anthropic-version': '2023-06-01',
          'content-type': 'application/json'
        }
      }
    );

    res.json({ reply: response.data.content[0].text });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
