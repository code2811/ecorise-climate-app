const axios = require('axios');
const AlertLog = require('../models/AlertLog');

exports.getWeatherAlerts = async (req, res) => {
  try {
    const { latitude, longitude, userId } = req.body;
    const apiKey = process.env.OPENWEATHER_API_KEY;
    
    const weatherResponse = await axios.get(
      `https://api.openweathermap.org/data/2.5/weather?lat=${latitude}&lon=${longitude}&appid=${apiKey}&units=metric`
    );

    const weatherData = weatherResponse.data;
    const alerts = [];

    if (weatherData.weather[0].main === 'Rain' || weatherData.weather[0].main === 'Thunderstorm') {
      alerts.push({
        type: 'flood_risk',
        severity: weatherData.rain?.['1h'] > 10 ? 'high' : 'medium',
        message: `Heavy rainfall detected. Flood risk in ${weatherData.name}. Stay alert.`
      });
    }

    if (alerts.length > 0) {
      await AlertLog.create({
        userId,
        alertType: alerts[0].type,
        severity: alerts[0].severity,
        message: alerts[0].message,
        location: { latitude, longitude, city: weatherData.name },
        weatherData
      });
    }

    res.json({ weather: weatherData, alerts });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getAlertLogs = async (req, res) => {
  try {
    const logs = await AlertLog.find({ userId: req.params.userId }).sort({ timestamp: -1 });
    res.json(logs);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
