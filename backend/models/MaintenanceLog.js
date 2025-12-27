const mongoose = require('mongoose');

const maintenanceLogSchema = new mongoose.Schema({
  maintenanceRequest: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'MaintenanceRequest',
    required: [true, 'Maintenance request is required']
  },
  action: {
    type: String,
    required: [true, 'Action is required'],
    trim: true,
    maxlength: [500, 'Action cannot exceed 500 characters']
  },
  description: {
    type: String,
    trim: true,
    maxlength: [1000, 'Description cannot exceed 1000 characters']
  },
  actionDate: {
    type: Date,
    default: Date.now
  },
  performedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Performer is required']
  },
  timeSpent: {
    type: Number, // in hours
    min: [0, 'Time spent cannot be negative']
  },
  partsUsed: [{
    partName: {
      type: String,
      required: true,
      trim: true
    },
    quantity: {
      type: Number,
      required: true,
      min: [1, 'Quantity must be at least 1']
    },
    cost: {
      type: Number,
      min: [0, 'Cost cannot be negative']
    }
  }],
  attachments: [String], // URLs to images, documents
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Index for efficient querying
maintenanceLogSchema.index({ maintenanceRequest: 1, actionDate: -1 });

module.exports = mongoose.model('MaintenanceLog', maintenanceLogSchema);