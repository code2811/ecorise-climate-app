const mongoose = require('mongoose');

// Every SMS sent or received, so the cooperative can see each conversation.
const smsMessageSchema = new mongoose.Schema(
  {
    direction: { type: String, enum: ['in', 'out'], required: true },
    phone: { type: String, required: true, trim: true },
    text: { type: String, required: true, maxlength: 1600 },
    farmer: { type: mongoose.Schema.Types.ObjectId, ref: 'Farmer' },
    // simulated = shown in the in-app phone only; sent/failed = real SMS provider
    status: { type: String, enum: ['received', 'simulated', 'sent', 'failed'], required: true },
    providerId: String,
    error: String,
  },
  { timestamps: true }
);

smsMessageSchema.index({ phone: 1, createdAt: 1 });
smsMessageSchema.index({ farmer: 1, createdAt: 1 });

module.exports = mongoose.model('SmsMessage', smsMessageSchema);
