const mongoose = require('mongoose');

const campusDataSchema = new mongoose.Schema({
  key: {
    type: String,
    required: true,
    unique: true,
    trim: true,
  },
  label: {
    type: String,
    required: true,
    trim: true,
  },
  value: {
    type: mongoose.Schema.Types.Mixed,
    default: 0,
  },
  type: {
    type: String,
    enum: ['number', 'string', 'boolean', 'object'],
    default: 'number',
  },
  category: {
    type: String,
    default: 'overview',
    trim: true,
  },
  metadata: {
    type: mongoose.Schema.Types.Mixed,
    default: {},
  },
}, { timestamps: true });

module.exports = mongoose.model('CampusData', campusDataSchema);
