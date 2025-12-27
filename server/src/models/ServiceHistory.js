const mongoose = require('mongoose');

const serviceHistorySchema = new mongoose.Schema({
  id: {
    type: String,
    required: true,
    unique: true,
  },
  equipmentId: {
    type: String,
    required: true,
    ref: 'Equipment',
  },
  serviceDate: {
    type: Date,
    required: true,
  },
  type: {
    type: String,
    required: true,
    enum: ['Preventive', 'Corrective'],
  },
  issueActivity: {
    type: String,
    required: true,
  },
  technician: {
    type: String,
    required: true,
  },
  duration: {
    type: String,
    required: true,
  },
  status: {
    type: String,
    required: true,
    enum: ['Completed', 'In Progress', 'Pending'],
    default: 'Pending',
  },
}, {
  timestamps: true,
});

module.exports = mongoose.model('ServiceHistory', serviceHistorySchema);
