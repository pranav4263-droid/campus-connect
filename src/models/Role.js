const mongoose = require('mongoose');

const roleSchema = new mongoose.Schema({
  name: {
    type: String,
    enum: ['admin', 'manager', 'student', 'faculty'],
    required: true,
    unique: true,
  },
  permissions: [{ type: String }],
}, { timestamps: true });

module.exports = mongoose.model('Role', roleSchema);
