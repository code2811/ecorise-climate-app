const mongoose = require('mongoose');
const { CROPS, SECTORS, PRACTICES, LANGUAGES } = require('../config/catalog');

// A farmer joins either by SMS (status starts as "pending" while they answer
// the sign-up questions) or is added on the website (status "active").
const isActive = function () {
  return this.status === 'active';
};

const farmerSchema = new mongoose.Schema(
  {
    fullName: { type: String, trim: true },
    phone: { type: String, trim: true },
    gender: { type: String, enum: ['female', 'male', 'other'] },
    village: { type: String, trim: true },
    cell: { type: String, trim: true },
    sector: { type: String, enum: Object.keys(SECTORS), required: isActive },
    cooperative: { type: String, trim: true },
    crops: {
      type: [{ type: String, enum: Object.keys(CROPS) }],
      validate: {
        validator(v) { return this.status !== 'active' || v.length > 0; },
        message: 'Select at least one crop',
      },
    },
    plotSizeHa: { type: Number, min: 0, max: 50 },
    // Optional: a field agent or cooperative staff member who follows this farmer.
    agent: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },

    language: { type: String, enum: Object.keys(LANGUAGES), default: 'rw' },
    source: { type: String, enum: ['sms', 'web'], default: 'web' },
    status: { type: String, enum: ['pending', 'active', 'stopped'], default: 'active' },
    // Where the farmer is in the SMS sign-up: language → crop → sector → consent → done.
    smsStep: { type: String, enum: ['language', 'crop', 'sector', 'consent', 'done'], default: 'done' },
    // The question the farmer was last asked by SMS, so a reply like "1" makes sense.
    pending: {
      type: { type: String, enum: ['adoption', 'rating'] },
      practice: { type: String, enum: Object.keys(PRACTICES) },
      advisory: { type: mongoose.Schema.Types.ObjectId, ref: 'Advisory' },
    },
    lastAdviceAt: Date,

    // Informed consent must be recorded before a farmer gets advice.
    consentGiven: {
      type: Boolean,
      default: false,
      validate: {
        validator(v) { return this.status !== 'active' || v === true; },
        message: 'Farmer consent is required',
      },
    },
    consentDate: Date,
    notes: { type: String, trim: true, maxlength: 1000 },
  },
  { timestamps: true }
);

farmerSchema.index({ agent: 1 });
farmerSchema.index({ cooperative: 1 });
farmerSchema.index({ phone: 1 }, { unique: true, partialFilterExpression: { phone: { $type: 'string' } } });

module.exports = mongoose.model('Farmer', farmerSchema);
