const mongoose = require('mongoose');

const IncidentSchema = new mongoose.Schema(
  {
    title: { type: String, required: [true, 'Title is required'], trim: true },
    service: { type: String, required: [true, 'Service name is required'], trim: true },
    severity: {
      type: String,
      enum: ['low', 'medium', 'high', 'critical'],
      default: 'medium'
    },
    status: {
      type: String,
      enum: ['investigating', 'identified', 'resolved'],
      default: 'investigating'
    },
    notes: { type: String, default: '' }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Incident', IncidentSchema);
