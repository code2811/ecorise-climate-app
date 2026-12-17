const mongoose = require('mongoose');
const { CROPS, PRACTICES } = require('../config/catalog');

const recommendationSchema = new mongoose.Schema(
  {
    practice: { type: String, enum: Object.keys(PRACTICES), required: true },
    priority: { type: String, enum: ['high', 'medium', 'low'], required: true },
    reason: String,
    action_en: String,
    action_rw: String,
  },
  { _id: false }
);

const advisorySchema = new mongoose.Schema(
  {
    farmer: { type: mongoose.Schema.Types.ObjectId, ref: 'Farmer', required: true },
    agent: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    crop: { type: String, enum: Object.keys(CROPS), required: true },
    sector: String,
    season: { type: String, enum: ['A', 'B', 'C'] },
    weather: {
      available: Boolean,
      days: Number,
      totalRainMm: Number,
      heavyRainDays: Number,
      dryDays: Number,
      maxTempC: Number,
      source: String,
    },
    signals: [String],
    recommendations: [recommendationSchema],
    summary_en: String,
    summary_rw: String,
    generatedBy: { type: String, enum: ['rules', 'rules+llm'], default: 'rules' },
    deliveredAt: Date, // when the agent relayed it to the farmer
    feedbackRating: { type: Number, min: 1, max: 5 }, // farmer's rating (Objective 4)
    feedbackComment: { type: String, maxlength: 500 },
  },
  { timestamps: true }
);

advisorySchema.index({ farmer: 1, createdAt: -1 });

module.exports = mongoose.model('Advisory', advisorySchema);
