const mongoose = require('mongoose');

const equipmentSchema = new mongoose.Schema({
  id: {
    type: String,
    required: true,
    unique: true,
  },
  name: {
    type: String,
    required: true,
  },
  uniqueCode: {
    type: String,
    required: true,
    unique: true,
  },
  department: {
    type: String,
    required: true,
    enum: ['Office', 'Production Unit'],
  },
  location: {
    type: String,
    required: true,
  },
  purchasedOn: {
    type: Date,
    required: true,
  },
  healthScore: {
    type: Number,
    required: true,
    min: 0,
    max: 100,
    default: 100,
  },
  status: {
    type: String,
    required: true,
    enum: ['Active', 'Under Maintenance', 'Scrapped'],
    default: 'Active',
  },
}, {
  timestamps: true,
});

module.exports = mongoose.model('Equipment', equipmentSchema);
