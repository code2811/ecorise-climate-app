const mongoose = require('mongoose');
const { PRACTICES, PRACTICE_STATUSES } = require('../config/catalog');

// One row per observation. The latest row for a farmer + practice is its
// current status, so the full history of adoption is kept.
const practiceLogSchema = new mongoose.Schema(
  {
    farmer: { type: mongoose.Schema.Types.ObjectId, ref: 'Farmer', required: true },
    agent: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    source: { type: String, enum: ['sms', 'web'], default: 'web' },
    advisory: { type: mongoose.Schema.Types.ObjectId, ref: 'Advisory' },
    practice: { type: String, enum: Object.keys(PRACTICES), required: true },
    status: { type: String, enum: PRACTICE_STATUSES, required: true },
    // true = someone saw it on the farm, false = farmer reported it (e.g. by SMS)
    verified: { type: Boolean, default: false },
    visitDate: { type: Date, default: Date.now },
    notes: { type: String, trim: true, maxlength: 500 },
  },
  { timestamps: true }
);

practiceLogSchema.index({ farmer: 1, practice: 1, visitDate: -1 });

module.exports = mongoose.model('PracticeLog', practiceLogSchema);
