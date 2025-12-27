const MaintenanceRequest = require('../models/MaintenanceRequest');
const Equipment = require('../models/Equipment');
const User = require('../models/User');
const EquipmentService = require('../services/equipmentService');
const IntelligenceService = require('../services/intelligenceService');
const { validationResult } = require('express-validator');

// @desc    Get all equipment
// @route   GET /api/maintenance/equipment
// @access  Private
const getEquipment = async (req, res) => {
  try {
    const equipment = EquipmentService.getEquipmentData();
    
    res.status(200).json({
      success: true,
      data: equipment
    });
  } catch (error) {
    console.error('Get equipment error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching equipment'
    });
  }
};

// @desc    Get equipment issues by name
// @route   GET /api/maintenance/equipment/:name/issues
// @access  Private
const getEquipmentIssues = async (req, res) => {
  try {
    const { name } = req.params;
    const allIssues = EquipmentService.getEquipmentIssues();
    const issues = allIssues[name] || [];
    
    res.status(200).json({
      success: true,
      data: {
        equipmentName: name,
        issues: issues
      }
    });
  } catch (error) {
    console.error('Get equipment issues error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching equipment issues'
    });
  }
};

// @desc    Get maintenance teams
// @route   GET /api/maintenance/teams
// @access  Private
const getMaintenanceTeams = async (req, res) => {
  try {
    const teams = EquipmentService.getMaintenanceTeams();
    
    res.status(200).json({
      success: true,
      data: teams
    });
  } catch (error) {
    console.error('Get maintenance teams error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching maintenance teams'
    });
  }
};

// @desc    Auto-assign team and technician
// @route   POST /api/maintenance/auto-assign
// @access  Private
const autoAssignTechnician = async (req, res) => {
  try {
    const { equipmentName, selectedIssue } = req.body;
    
    if (!equipmentName || !selectedIssue) {
      return res.status(400).json({
        success: false,
        message: 'Equipment name and selected issue are required'
      });
    }

    // Get assigned team
    const assignedTeam = EquipmentService.getTeamByEquipment(equipmentName);
    
    if (!assignedTeam) {
      return res.status(404).json({
        success: false,
        message: 'No team found for this equipment type'
      });
    }

    // Get assigned technician using mock ML logic
    const assignedTechnician = EquipmentService.assignTechnician(
      equipmentName, 
      selectedIssue, 
      assignedTeam.teamId
    );

    res.status(200).json({
      success: true,
      data: {
        assignedTeam: assignedTeam,
        assignedTechnician: assignedTechnician,
        assignmentReason: `Auto-assigned based on equipment type "${equipmentName}" and issue "${selectedIssue}"`
      }
    });
  } catch (error) {
    console.error('Auto-assign technician error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during auto-assignment'
    });
  }
};

// @desc    Create maintenance request
// @route   POST /api/maintenance/requests
// @access  Private
const createMaintenanceRequest = async (req, res) => {
  try {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const {
      subject,
      description,
      requestType,
      priority = 'Medium',
      equipmentId,
      selectedIssue,
      scheduledDate,
      estimatedDuration,
      notes
    } = req.body;

    // Get equipment data to find team assignment
    const equipmentData = EquipmentService.getEquipmentData();
    const equipment = equipmentData.find(eq => eq.equipmentId === equipmentId);
    
    if (!equipment) {
      return res.status(404).json({
        success: false,
        message: 'Equipment not found'
      });
    }

    // Auto-assign technician
    const assignedTechnician = EquipmentService.assignTechnician(
      equipment.name,
      selectedIssue,
      equipment.assignedTeamId
    );

    // Create maintenance request (using equipmentId as string since we're using mock data)
    const maintenanceRequest = new MaintenanceRequest({
      subject,
      description,
      requestType,
      priority,
      equipmentId: equipmentId, // Store as string for now
      selectedIssue,
      assignedTeamId: equipment.assignedTeamId,
      assignedTechnicianId: assignedTechnician.id,
      requestedBy: req.user._id,
      scheduledDate: scheduledDate ? new Date(scheduledDate) : null,
      estimatedDuration: estimatedDuration ? parseFloat(estimatedDuration) : null,
      notes
    });

    await maintenanceRequest.save();

    // Populate the response with user data
    await maintenanceRequest.populate('requestedBy', 'name email');

    res.status(201).json({
      success: true,
      message: 'Maintenance request created successfully',
      data: {
        request: maintenanceRequest,
        assignedTechnician: assignedTechnician,
        equipment: equipment
      }
    });

  } catch (error) {
    console.error('Create maintenance request error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error creating maintenance request'
    });
  }
};

// @desc    Get maintenance requests
// @route   GET /api/maintenance/requests
// @access  Private
const getMaintenanceRequests = async (req, res) => {
  try {
    const { status, priority, requestType, page = 1, limit = 10 } = req.query;
    
    // Build filter object
    const filter = {};
    if (status) filter.status = status;
    if (priority) filter.priority = priority;
    if (requestType) filter.requestType = requestType;

    // Role-based filtering
    if (req.user.role === 'Employee') {
      filter.requestedBy = req.user._id;
    } else if (req.user.role === 'Technician') {
      filter.assignedTechnicianId = req.user._id;
    }

    const requests = await MaintenanceRequest.find(filter)
      .populate('requestedBy', 'name email')
      .populate('assignedTechnicianId', 'name email')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await MaintenanceRequest.countDocuments(filter);

    res.status(200).json({
      success: true,
      data: {
        requests,
        pagination: {
          current: page,
          pages: Math.ceil(total / limit),
          total
        }
      }
    });

  } catch (error) {
    console.error('Get maintenance requests error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching maintenance requests'
    });
  }
};

// @desc    ML Risk and Priority Prediction
// @route   POST /api/maintenance/ml-predict
// @access  Private
const mlRiskPrediction = async (req, res) => {
  try {
    const {
      equipment_id,
      equipment_age_days,
      warranty_expired,
      health_score,
      breakdowns_30d,
      avg_daily_usage_30d
    } = req.body;

    // Validate required fields
    if (!equipment_id || equipment_age_days === undefined || warranty_expired === undefined || 
        health_score === undefined || breakdowns_30d === undefined || avg_daily_usage_30d === undefined) {
      return res.status(400).json({
        success: false,
        message: 'All ML input fields are required'
      });
    }

    // Validate ranges
    if (health_score < 0 || health_score > 100) {
      return res.status(400).json({
        success: false,
        message: 'Health score must be between 0 and 100'
      });
    }

    if (avg_daily_usage_30d < 0 || avg_daily_usage_30d > 24) {
      return res.status(400).json({
        success: false,
        message: 'Average daily usage must be between 0 and 24 hours'
      });
    }

    // Mock ML prediction logic (replace with actual ML model call)
    const prediction = generateMockMLPrediction({
      equipment_id,
      equipment_age_days,
      warranty_expired,
      health_score,
      breakdowns_30d,
      avg_daily_usage_30d
    });

    // Get equipment details
    const equipmentData = EquipmentService.getEquipmentData();
    const equipment = equipmentData.find(eq => eq.equipmentId === equipment_id);

    const response = {
      equipment_id,
      equipment_name: equipment?.name || 'Unknown Equipment',
      failure_risk: prediction.failure_risk,
      priority: prediction.priority,
      confidence: prediction.confidence,
      location: equipment?.location || 'Unknown Location',
      department: equipment?.department || 'Unknown Department'
    };

    res.status(200).json({
      success: true,
      data: response
    });

  } catch (error) {
    console.error('ML prediction error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during ML prediction'
    });
  }
};

// Mock ML prediction function (replace with actual ML model integration)
const generateMockMLPrediction = (input) => {
  const {
    equipment_age_days,
    warranty_expired,
    health_score,
    breakdowns_30d,
    avg_daily_usage_30d
  } = input;

  // Calculate risk factors
  let riskScore = 0;
  let confidence = 1.0;

  // Age factor (older equipment = higher risk)
  const ageYears = equipment_age_days / 365;
  if (ageYears > 5) riskScore += 30;
  else if (ageYears > 3) riskScore += 20;
  else if (ageYears > 1) riskScore += 10;

  // Warranty factor
  if (warranty_expired === 1) riskScore += 20;

  // Health score factor (lower health = higher risk)
  if (health_score < 30) riskScore += 40;
  else if (health_score < 50) riskScore += 30;
  else if (health_score < 70) riskScore += 20;
  else if (health_score < 90) riskScore += 10;

  // Breakdown factor
  if (breakdowns_30d > 5) riskScore += 40;
  else if (breakdowns_30d > 3) riskScore += 30;
  else if (breakdowns_30d > 1) riskScore += 20;
  else if (breakdowns_30d > 0) riskScore += 10;

  // Usage factor (high usage = higher risk)
  if (avg_daily_usage_30d > 16) riskScore += 20;
  else if (avg_daily_usage_30d > 12) riskScore += 15;
  else if (avg_daily_usage_30d > 8) riskScore += 10;

  // Determine risk level
  let failure_risk, priority;
  if (riskScore >= 80) {
    failure_risk = 'High';
    priority = 'High';
    confidence = Math.max(0.85, confidence - 0.1);
  } else if (riskScore >= 50) {
    failure_risk = 'Medium';
    priority = 'Medium';
    confidence = Math.max(0.75, confidence - 0.15);
  } else {
    failure_risk = 'Low';
    priority = 'Low';
    confidence = Math.max(0.70, confidence - 0.2);
  }

  // Add some randomness to confidence for realism
  confidence = Math.max(0.5, confidence - Math.random() * 0.2);

  return {
    failure_risk,
    priority,
    confidence: Math.round(confidence * 100) / 100
  };
};

// @desc    Get maintenance requests for Kanban board with role-based filtering
// @route   GET /api/maintenance/kanban-requests
// @access  Private
const getKanbanRequests = async (req, res) => {
  try {
    const userRole = req.user.role;
    const userId = req.user._id;
    
    // Build filter based on user role
    let filter = {};
    
    switch (userRole) {
      case 'Technician':
        // Technicians see only requests from their team
        const technicianUser = await User.findById(userId);
        if (technicianUser && technicianUser.teamId) {
          filter.assignedTeamId = technicianUser.teamId;
        } else {
          // If no team assigned, show only self-assigned requests
          filter.assignedTechnicianId = userId;
        }
        break;
        
      case 'Employee':
        // Employees see only their own requests
        filter.requestedBy = userId;
        break;
        
      case 'Manager':
      case 'Admin':
        // Managers and Admins see all requests
        break;
        
      default:
        filter.requestedBy = userId;
    }

    const requests = await MaintenanceRequest.find(filter)
      .populate('requestedBy', 'name email')
      .populate('assignedTechnicianId', 'name email specialization')
      .populate('equipment', 'name location healthScore')
      .sort({ createdAt: -1 });

    // Add equipment names for display
    const requestsWithEquipment = requests.map(request => {
      const equipmentData = EquipmentService.getEquipmentData();
      const equipment = equipmentData.find(eq => eq.equipmentId === request.equipmentId);
      
      return {
        ...request.toObject(),
        equipmentName: equipment?.name || request.equipmentId
      };
    });

    res.status(200).json({
      success: true,
      data: requestsWithEquipment
    });

  } catch (error) {
    console.error('Get Kanban requests error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching maintenance requests'
    });
  }
};

// @desc    Update request status
// @route   PUT /api/maintenance/requests/:id/status
// @access  Private
const updateRequestStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, completionNotes } = req.body;
    const userId = req.user._id;
    const userRole = req.user.role;

    const request = await MaintenanceRequest.findById(id);
    if (!request) {
      return res.status(404).json({
        success: false,
        message: 'Maintenance request not found'
      });
    }

    // Check permissions
    const canUpdate = await checkStatusUpdatePermission(request, status, userId, userRole);
    if (!canUpdate.allowed) {
      return res.status(403).json({
        success: false,
        message: canUpdate.message
      });
    }

    // Update status based on the target status
    let updatedRequest;
    
    switch (status) {
      case 'In Progress':
        updatedRequest = await request.startWork(userId);
        break;
        
      case 'Repaired':
        updatedRequest = await request.completeWork(userId, completionNotes);
        
        // Update equipment health score for corrective maintenance
        if (request.requestType === 'Corrective') {
          const equipment = await Equipment.findOne({ equipmentId: request.equipmentId });
          if (equipment) {
            await equipment.updateHealthScore(10, 'Corrective maintenance completed');
          }
        } else if (request.requestType === 'Preventive') {
          const equipment = await Equipment.findOne({ equipmentId: request.equipmentId });
          if (equipment) {
            await equipment.updateHealthScore(15, 'Preventive maintenance completed');
            equipment.lastMaintenanceDate = new Date();
            await equipment.save();
          }
        }
        break;
        
      case 'Scrap':
        updatedRequest = await request.markAsScrap(userId, completionNotes);
        
        // Mark equipment as scrap
        const equipment = await Equipment.findOne({ equipmentId: request.equipmentId });
        if (equipment) {
          equipment.isScrap = true;
          equipment.healthScore = 0;
          await equipment.save();
        }
        break;
        
      default:
        request.status = status;
        updatedRequest = await request.save();
    }

    res.status(200).json({
      success: true,
      data: updatedRequest,
      message: `Request status updated to ${status}`
    });

  } catch (error) {
    console.error('Update request status error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error updating request status'
    });
  }
};

// @desc    Assign technician to request
// @route   PUT /api/maintenance/requests/:id/assign
// @access  Private
const assignTechnician = async (req, res) => {
  try {
    const { id } = req.params;
    const { technicianId, selfAssigned = false } = req.body;
    const userId = req.user._id;
    const userRole = req.user.role;

    const request = await MaintenanceRequest.findById(id);
    if (!request) {
      return res.status(404).json({
        success: false,
        message: 'Maintenance request not found'
      });
    }

    // Check permissions
    if (selfAssigned) {
      // Technician self-assigning
      if (userRole !== 'Technician' || technicianId !== userId.toString()) {
        return res.status(403).json({
          success: false,
          message: 'You can only self-assign to yourself'
        });
      }
      
      // Check if technician belongs to the assigned team
      const technician = await User.findById(technicianId);
      if (!technician || technician.teamId !== request.assignedTeamId) {
        return res.status(403).json({
          success: false,
          message: 'You can only self-assign requests from your team'
        });
      }
    } else {
      // Manager/Admin assigning
      if (userRole !== 'Manager' && userRole !== 'Admin') {
        return res.status(403).json({
          success: false,
          message: 'Only managers and admins can assign technicians'
        });
      }
    }

    // Update assignment
    request.assignedTechnicianId = technicianId;
    
    // Add to work log
    request.workLog.push({
      action: selfAssigned ? 'Self Assigned' : 'Assigned',
      performedBy: userId,
      notes: selfAssigned ? 'Technician self-assigned to request' : `Assigned to technician`
    });

    await request.save();

    res.status(200).json({
      success: true,
      data: request,
      message: 'Technician assigned successfully'
    });

  } catch (error) {
    console.error('Assign technician error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error assigning technician'
    });
  }
};

// @desc    Get technician recommendations using Smart Workload Balancer
// @route   POST /api/maintenance/recommend-technician
// @access  Private
const recommendTechnician = async (req, res) => {
  try {
    const { teamId, priority = 'Medium' } = req.body;
    
    if (!teamId) {
      return res.status(400).json({
        success: false,
        message: 'Team ID is required'
      });
    }

    const recommendations = await IntelligenceService.recommendTechnician(teamId, priority);
    
    if (!recommendations.success) {
      return res.status(404).json(recommendations);
    }

    res.status(200).json({
      success: true,
      data: recommendations
    });

  } catch (error) {
    console.error('Recommend technician error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error generating technician recommendations'
    });
  }
};

// @desc    Get work log for a request
// @route   GET /api/maintenance/requests/:id/worklog
// @access  Private
const getRequestWorkLog = async (req, res) => {
  try {
    const { id } = req.params;
    
    const request = await MaintenanceRequest.findById(id)
      .populate('workLog.performedBy', 'name email')
      .select('workLog timeTracking');
    
    if (!request) {
      return res.status(404).json({
        success: false,
        message: 'Maintenance request not found'
      });
    }

    res.status(200).json({
      success: true,
      data: request.workLog.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
    });

  } catch (error) {
    console.error('Get work log error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching work log'
    });
  }
};

// @desc    Add work log entry
// @route   POST /api/maintenance/requests/:id/worklog
// @access  Private
const addWorkLogEntry = async (req, res) => {
  try {
    const { id } = req.params;
    const { action, notes, attachments = [] } = req.body;
    const userId = req.user._id;
    
    const request = await MaintenanceRequest.findById(id);
    if (!request) {
      return res.status(404).json({
        success: false,
        message: 'Maintenance request not found'
      });
    }

    const logEntry = {
      timestamp: new Date(),
      action,
      performedBy: userId,
      notes,
      attachments
    };

    request.workLog.push(logEntry);
    await request.save();

    // Populate the new entry for response
    await request.populate('workLog.performedBy', 'name email');
    const newEntry = request.workLog[request.workLog.length - 1];

    res.status(201).json({
      success: true,
      data: newEntry,
      message: 'Work log entry added successfully'
    });

  } catch (error) {
    console.error('Add work log entry error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error adding work log entry'
    });
  }
};

// @desc    Get dashboard analytics
// @route   GET /api/maintenance/dashboard-analytics
// @access  Private
const getDashboardAnalytics = async (req, res) => {
  try {
    const userRole = req.user.role;
    const userId = req.user._id;
    
    // Build filter based on user role
    let filter = {};
    
    switch (userRole) {
      case 'Technician':
        const technicianUser = await User.findById(userId);
        if (technicianUser && technicianUser.teamId) {
          filter.assignedTeamId = technicianUser.teamId;
        } else {
          filter.assignedTechnicianId = userId;
        }
        break;
      case 'Employee':
        filter.requestedBy = userId;
        break;
    }

    // Get current date ranges
    const today = new Date();
    const startOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const startOfWeek = new Date(today.setDate(today.getDate() - today.getDay()));
    const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);

    // Aggregate data
    const [
      totalRequests,
      activeRequests,
      completedToday,
      newRequests,
      inProgressRequests,
      completedRequests,
      overdueRequests,
      avgResponseTime
    ] = await Promise.all([
      MaintenanceRequest.countDocuments(filter),
      MaintenanceRequest.countDocuments({ ...filter, status: { $in: ['New', 'In Progress'] } }),
      MaintenanceRequest.countDocuments({ 
        ...filter, 
        status: 'Repaired',
        completedAt: { $gte: startOfDay }
      }),
      MaintenanceRequest.countDocuments({ ...filter, status: 'New' }),
      MaintenanceRequest.countDocuments({ ...filter, status: 'In Progress' }),
      MaintenanceRequest.countDocuments({ ...filter, status: 'Repaired' }),
      MaintenanceRequest.countDocuments({ 
        ...filter, 
        status: { $nin: ['Repaired', 'Scrap'] },
        scheduledDate: { $lt: today }
      }),
      calculateAverageResponseTime(filter)
    ]);

    // Team performance data
    const teamPerformance = await getTeamPerformanceData();

    // Equipment health overview
    const equipmentHealth = await getEquipmentHealthOverview();

    const analytics = {
      totalRequests,
      activeRequests,
      completedToday,
      newRequests,
      inProgressRequests,
      completedRequests,
      overdueRequests,
      avgResponseTime,
      teamPerformance,
      equipmentHealth,
      trends: {
        requestsThisWeek: await MaintenanceRequest.countDocuments({
          ...filter,
          createdAt: { $gte: startOfWeek }
        }),
        requestsThisMonth: await MaintenanceRequest.countDocuments({
          ...filter,
          createdAt: { $gte: startOfMonth }
        })
      }
    };

    res.status(200).json({
      success: true,
      data: analytics
    });

  } catch (error) {
    console.error('Dashboard analytics error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching dashboard analytics'
    });
  }
};

// @desc    Get preventive maintenance triggers
// @route   GET /api/maintenance/preventive-triggers
// @access  Private
const getPreventiveTriggers = async (req, res) => {
  try {
    const triggers = await IntelligenceService.analyzePreventiveTriggers();
    
    res.status(200).json({
      success: true,
      data: triggers
    });

  } catch (error) {
    console.error('Preventive triggers error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching preventive triggers'
    });
  }
};

// @desc    Schedule preventive maintenance
// @route   POST /api/maintenance/schedule-preventive
// @access  Private
const schedulePreventiveMaintenance = async (req, res) => {
  try {
    const { equipmentId } = req.body;
    const managerId = req.user._id;
    
    if (req.user.role !== 'Manager' && req.user.role !== 'Admin') {
      return res.status(403).json({
        success: false,
        message: 'Only managers and admins can schedule preventive maintenance'
      });
    }

    // Get equipment data
    const equipmentData = EquipmentService.getEquipmentData();
    const equipment = equipmentData.find(eq => eq.equipmentId === equipmentId);
    
    if (!equipment) {
      return res.status(404).json({
        success: false,
        message: 'Equipment not found'
      });
    }

    // Create preventive maintenance request
    const preventiveRequest = new MaintenanceRequest({
      subject: `Preventive Maintenance - ${equipment.name}`,
      description: `Scheduled preventive maintenance for ${equipment.name} based on AI analysis`,
      requestType: 'Preventive',
      priority: 'Medium',
      equipmentId: equipmentId,
      selectedIssue: 'Preventive Maintenance',
      assignedTeamId: equipment.assignedTeamId,
      requestedBy: managerId,
      isAutoGenerated: true,
      scheduledDate: new Date(Date.now() + 24 * 60 * 60 * 1000), // Tomorrow
      notes: 'Auto-scheduled based on AI preventive trigger analysis'
    });

    await preventiveRequest.save();

    res.status(201).json({
      success: true,
      data: preventiveRequest,
      message: 'Preventive maintenance scheduled successfully'
    });

  } catch (error) {
    console.error('Schedule preventive maintenance error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error scheduling preventive maintenance'
    });
  }
};

// Helper functions
const calculateAverageResponseTime = async (filter) => {
  try {
    const completedRequests = await MaintenanceRequest.find({
      ...filter,
      status: 'Repaired',
      completedAt: { $exists: true }
    }).select('createdAt completedAt');

    if (completedRequests.length === 0) return 0;

    const totalTime = completedRequests.reduce((sum, request) => {
      const responseTime = new Date(request.completedAt) - new Date(request.createdAt);
      return sum + responseTime;
    }, 0);

    // Return average in hours
    return Math.round((totalTime / completedRequests.length) / (1000 * 60 * 60));
  } catch (error) {
    console.error('Calculate average response time error:', error);
    return 0;
  }
};

const getTeamPerformanceData = async () => {
  try {
    const teams = ['T01', 'T02', 'T03'];
    const performance = [];

    for (const teamId of teams) {
      const totalRequests = await MaintenanceRequest.countDocuments({ assignedTeamId: teamId });
      const completedRequests = await MaintenanceRequest.countDocuments({ 
        assignedTeamId: teamId, 
        status: 'Repaired' 
      });
      
      const efficiency = totalRequests > 0 ? Math.round((completedRequests / totalRequests) * 100) : 0;
      
      performance.push({
        teamId,
        teamName: teamId === 'T01' ? 'Mechanical' : teamId === 'T02' ? 'Electrical' : 'IT Support',
        totalRequests,
        completedRequests,
        efficiency
      });
    }

    return performance;
  } catch (error) {
    console.error('Team performance data error:', error);
    return [];
  }
};

const getEquipmentHealthOverview = async () => {
  try {
    const equipmentData = EquipmentService.getEquipmentData();
    
    const healthCategories = {
      excellent: equipmentData.filter(eq => eq.healthScore >= 90).length,
      good: equipmentData.filter(eq => eq.healthScore >= 70 && eq.healthScore < 90).length,
      fair: equipmentData.filter(eq => eq.healthScore >= 50 && eq.healthScore < 70).length,
      poor: equipmentData.filter(eq => eq.healthScore < 50).length
    };

    const averageHealth = Math.round(
      equipmentData.reduce((sum, eq) => sum + eq.healthScore, 0) / equipmentData.length
    );

    return {
      total: equipmentData.length,
      averageHealth,
      categories: healthCategories,
      criticalEquipment: equipmentData.filter(eq => eq.healthScore < 30).length
    };
  } catch (error) {
    console.error('Equipment health overview error:', error);
    return { total: 0, averageHealth: 0, categories: {}, criticalEquipment: 0 };
  }
};

// Helper function to check status update permissions
const checkStatusUpdatePermission = async (request, targetStatus, userId, userRole) => {
  switch (targetStatus) {
    case 'In Progress':
      if (userRole !== 'Technician') {
        return { allowed: false, message: 'Only technicians can start work' };
      }
      if (request.assignedTechnicianId && request.assignedTechnicianId.toString() !== userId.toString()) {
        return { allowed: false, message: 'Only the assigned technician can start work' };
      }
      return { allowed: true };
      
    case 'Repaired':
      if (userRole !== 'Technician') {
        return { allowed: false, message: 'Only technicians can complete work' };
      }
      if (request.assignedTechnicianId && request.assignedTechnicianId.toString() !== userId.toString()) {
        return { allowed: false, message: 'Only the assigned technician can complete work' };
      }
      return { allowed: true };
      
    case 'Scrap':
      if (userRole !== 'Manager' && userRole !== 'Admin') {
        return { allowed: false, message: 'Only managers and admins can mark requests as scrap' };
      }
      return { allowed: true };
      
    default:
      return { allowed: true };
  }
};

module.exports = {
  getEquipment,
  getEquipmentIssues,
  getMaintenanceTeams,
  autoAssignTechnician,
  createMaintenanceRequest,
  getMaintenanceRequests,
  mlRiskPrediction,
  getKanbanRequests,
  updateRequestStatus,
  assignTechnician,
  recommendTechnician,
  getRequestWorkLog,
  addWorkLogEntry,
  getDashboardAnalytics,
  getPreventiveTriggers,
  schedulePreventiveMaintenance
};