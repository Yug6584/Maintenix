const mongoose = require('mongoose');

const equipmentSchema = new mongoose.Schema({
  equipmentId: {
    type: String,
    required: true,
    unique: true
  },
  name: {
    type: String,
    required: [true, 'Equipment name is required'],
    trim: true,
    maxlength: [100, 'Equipment name cannot exceed 100 characters']
  },
  uniqueCode: {
    type: String,
    required: [true, 'Equipment code is required'],
    unique: true,
    trim: true,
    uppercase: true
  },
  department: {
    type: String,
    required: [true, 'Department is required'],
    enum: {
      values: ['Office', 'Production'],
      message: 'Department must be Office or Production'
    }
  },
  location: {
    type: String,
    required: [true, 'Location is required'],
    trim: true,
    maxlength: [100, 'Location cannot exceed 100 characters']
  },
  category: {
    type: String,
    required: [true, 'Category is required'],
    trim: true
  },
  assignedTeamId: {
    type: String,
    required: [true, 'Assigned team is required'],
    enum: {
      values: ['T01', 'T02', 'T03'],
      message: 'Team must be T01 (Mechanical), T02 (Electrical), or T03 (IT)'
    }
  },
  healthScore: {
    type: Number,
    default: 100,
    min: [0, 'Health score cannot be negative'],
    max: [100, 'Health score cannot exceed 100']
  },
  isScrap: {
    type: Boolean,
    default: false
  },
  purchasedOn: {
    type: Date,
    default: Date.now
  },
  warrantyEndDate: {
    type: Date
  },
  lastMaintenanceDate: {
    type: Date
  },
  totalBreakdowns: {
    type: Number,
    default: 0
  },
  breakdownHistory: [{
    date: { type: Date, default: Date.now },
    issue: String,
    severity: { type: String, enum: ['Low', 'Medium', 'High'], default: 'Medium' },
    requestId: { type: mongoose.Schema.Types.ObjectId, ref: 'MaintenanceRequest' }
  }],
  preventiveMaintenanceSchedule: {
    frequency: { type: String, enum: ['Weekly', 'Monthly', 'Quarterly', 'Yearly'] },
    nextDue: Date,
    lastCompleted: Date
  },
  specifications: {
    manufacturer: String,
    model: String,
    serialNumber: String,
    capacity: String,
    powerRating: String
  },
  commonIssues: [{
    type: String
  }],
  isActive: {
    type: Boolean,
    default: true
  },
  departmentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Department'
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Update updatedAt before saving
equipmentSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

// Method to update health score
equipmentSchema.methods.updateHealthScore = function(change, reason) {
  const oldScore = this.healthScore;
  this.healthScore = Math.max(0, Math.min(100, this.healthScore + change));
  
  // Log the change
  console.log(`Equipment ${this.name}: Health score changed from ${oldScore} to ${this.healthScore} (${reason})`);
  
  // Mark as scrap if health score reaches 0
  if (this.healthScore === 0) {
    this.isScrap = true;
  }
  
  return this.save();
};

// Method to add breakdown to history
equipmentSchema.methods.addBreakdown = function(issue, severity = 'Medium', requestId = null) {
  this.breakdownHistory.push({
    date: new Date(),
    issue,
    severity,
    requestId
  });
  this.totalBreakdowns += 1;
  
  // Reduce health score based on severity
  const healthReduction = {
    'Low': -5,
    'Medium': -10,
    'High': -20
  };
  
  return this.updateHealthScore(healthReduction[severity], `Breakdown: ${issue}`);
};

// Method to check if preventive maintenance is due
equipmentSchema.methods.isPreventiveMaintenanceDue = function() {
  if (!this.preventiveMaintenanceSchedule.nextDue) return false;
  return new Date() >= this.preventiveMaintenanceSchedule.nextDue;
};

// Method to check if equipment needs preventive maintenance trigger
equipmentSchema.methods.needsPreventiveTrigger = function() {
  // Check for 3 breakdowns in last 30 days
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
  
  const recentBreakdowns = this.breakdownHistory.filter(
    breakdown => breakdown.date >= thirtyDaysAgo
  );
  
  return recentBreakdowns.length >= 3;
};

// Static method to find equipment needing preventive maintenance
equipmentSchema.statics.findDueForMaintenance = function() {
  return this.find({
    isActive: true,
    isScrap: false,
    'preventiveMaintenanceSchedule.nextDue': { $lte: new Date() }
  });
};

// Static method to find equipment needing preventive triggers
equipmentSchema.statics.findNeedingPreventiveTrigger = function() {
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
  
  return this.aggregate([
    {
      $match: {
        isActive: true,
        isScrap: false
      }
    },
    {
      $addFields: {
        recentBreakdowns: {
          $filter: {
            input: '$breakdownHistory',
            cond: { $gte: ['$$this.date', thirtyDaysAgo] }
          }
        }
      }
    },
    {
      $match: {
        $expr: { $gte: [{ $size: '$recentBreakdowns' }, 3] }
      }
    }
  ]);
};

module.exports = mongoose.model('Equipment', equipmentSchema);