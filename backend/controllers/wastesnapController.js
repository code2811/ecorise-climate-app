const axios = require('axios');
const fs = require('fs');
const ScanHistory = require('../models/ScanHistory');

exports.analyzeWaste = async (req, res) => {
  try {
    const { userId } = req.body;
    const imageFile = req.file;

    if (!imageFile) {
      return res.status(400).json({ error: 'No image provided' });
    }

    const imageBuffer = fs.readFileSync(imageFile.path);
    const base64Image = imageBuffer.toString('base64');

    const visionResponse = await axios.post(
      'https://api.anthropic.com/v1/messages',
      {
        model: 'claude-3-5-sonnet-20241022',
        max_tokens: 1024,
        messages: [{
          role: 'user',
          content: [
            {
              type: 'image',
              source: {
                type: 'base64',
                media_type: imageFile.mimetype,
                data: base64Image
              }
            },
            {
              type: 'text',
              text: 'Identify the waste item in this image. Respond in JSON format: {"wasteType": "type", "recyclable": true/false, "disposalInstructions": "instructions"}'
            }
          ]
        }]
      },
      {
        headers: {
          'x-api-key': process.env.ANTHROPIC_API_KEY,
          'anthropic-version': '2023-06-01',
          'content-type': 'application/json'
        }
      }
    );

    const result = JSON.parse(visionResponse.data.content[0].text);

    const scanRecord = await ScanHistory.create({
      userId,
      imageUrl: imageFile.path,
      wasteType: result.wasteType,
      recyclable: result.recyclable,
      disposalInstructions: result.disposalInstructions
    });

    fs.unlinkSync(imageFile.path);

    res.json(scanRecord);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getHistory = async (req, res) => {
  try {
    const history = await ScanHistory.find({ userId: req.params.userId }).sort({ timestamp: -1 });
    res.json(history);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
