const mongoose = require('mongoose');

const scanHistorySchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  imageUrl: String,
  wasteType: String,
  recyclable: Boolean,
  disposalInstructions: String,
  timestamp: { type: Date, default: Date.now }
});

module.exports = mongoose.model('ScanHistory', scanHistorySchema);
