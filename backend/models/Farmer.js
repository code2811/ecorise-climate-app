const mongoose = require('mongoose');
const { CROPS, SECTORS } = require('../config/catalog');

const farmerSchema = new mongoose.Schema(
  {
    fullName: { type: String, required: true, trim: true },
    phone: { type: String, trim: true },
    gender: { type: String, enum: ['female', 'male', 'other'] },
    village: { type: String, trim: true },
    cell: { type: String, trim: true },
    sector: { type: String, enum: Object.keys(SECTORS), required: true },
    cooperative: { type: String, trim: true },
    crops: {
      type: [{ type: String, enum: Object.keys(CROPS) }],
      validate: [(v) => v.length > 0, 'Select at least one crop'],
    },
    plotSizeHa: { type: Number, min: 0, max: 50 },
    agent: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    // Informed consent must be recorded before a farmer is registered.
    consentGiven: {
      type: Boolean,
      required: true,
      validate: [(v) => v === true, 'Farmer consent is required'],
    },
    consentDate: { type: Date, default: Date.now },
    notes: { type: String, trim: true, maxlength: 1000 },
  },
  { timestamps: true }
);

farmerSchema.index({ agent: 1 });
farmerSchema.index({ cooperative: 1 });

module.exports = mongoose.model('Farmer', farmerSchema);
