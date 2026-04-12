const mongoose = require('mongoose');

const alertLogSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  alertType: String,
  severity: String,
  message: String,
  location: {
    latitude: Number,
    longitude: Number,
    city: String
  },
  weatherData: Object,
  timestamp: { type: Date, default: Date.now }
});

module.exports = mongoose.model('AlertLog', alertLogSchema);
