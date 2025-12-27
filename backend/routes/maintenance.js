const express = require('express');
const { body } = require('express-validator');
const {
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
} = require('../controllers/maintenanceController');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');

const router = express.Router();

// ML prediction validation rules
const mlPredictionValidation = [
  body('equipment_id')
    .notEmpty()
    .withMessage('Equipment ID is required'),
  body('equipment_age_days')
    .isInt({ min: 0, max: 10950 }) // Max ~30 years
    .withMessage('Equipment age must be between 0 and 10950 days'),
  body('warranty_expired')
    .isIn([0, 1])
    .withMessage('Warranty expired must be 0 or 1'),
  body('health_score')
    .isInt({ min: 0, max: 100 })
    .withMessage('Health score must be between 0 and 100'),
  body('breakdowns_30d')
    .isInt({ min: 0, max: 100 })
    .withMessage('Breakdowns must be between 0 and 100'),
  body('avg_daily_usage_30d')
    .isFloat({ min: 0, max: 24 })
    .withMessage('Average daily usage must be between 0 and 24 hours')
];
const createRequestValidation = [
  body('subject')
    .isLength({ min: 5, max: 200 })
    .withMessage('Subject must be between 5 and 200 characters'),
  body('description')
    .isLength({ min: 10, max: 1000 })
    .withMessage('Description must be between 10 and 1000 characters'),
  body('requestType')
    .isIn(['Corrective', 'Preventive'])
    .withMessage('Request type must be Corrective or Preventive'),
  body('priority')
    .optional()
    .isIn(['Low', 'Medium', 'High', 'Critical'])
    .withMessage('Priority must be Low, Medium, High, or Critical'),
  body('equipmentId')
    .notEmpty()
    .withMessage('Equipment ID is required'),
  body('selectedIssue')
    .notEmpty()
    .withMessage('Selected issue is required'),
  body('scheduledDate')
    .optional()
    .isISO8601()
    .withMessage('Scheduled date must be a valid date'),
  body('estimatedDuration')
    .optional()
    .isNumeric()
    .withMessage('Estimated duration must be a number')
];

// @route   GET /api/maintenance/equipment
// @desc    Get all equipment
// @access  Private (All authenticated users)
router.get('/equipment', authenticateToken, getEquipment);

// @route   GET /api/maintenance/equipment/:name/issues
// @desc    Get equipment issues by name
// @access  Private (All authenticated users)
router.get('/equipment/:name/issues', authenticateToken, getEquipmentIssues);

// @route   GET /api/maintenance/teams
// @desc    Get maintenance teams
// @access  Private (Admin, Manager, Technician)
router.get('/teams', authenticateToken, authorizeRoles('Admin', 'Manager', 'Technician'), getMaintenanceTeams);

// @route   POST /api/maintenance/auto-assign
// @desc    Auto-assign team and technician
// @access  Private (All authenticated users)
router.post('/auto-assign', authenticateToken, autoAssignTechnician);

// @route   POST /api/maintenance/ml-predict
// @desc    ML Risk and Priority Prediction
// @access  Private (All authenticated users)
router.post('/ml-predict', authenticateToken, mlPredictionValidation, mlRiskPrediction);

// @route   POST /api/maintenance/requests
// @desc    Create maintenance request
// @access  Private (All authenticated users)
router.post('/requests', authenticateToken, createRequestValidation, createMaintenanceRequest);

// @route   GET /api/maintenance/requests
// @desc    Get maintenance requests
// @access  Private (All authenticated users)
router.get('/requests', authenticateToken, getMaintenanceRequests);

// @route   GET /api/maintenance/kanban-requests
// @desc    Get maintenance requests for Kanban board with role-based filtering
// @access  Private (All authenticated users)
router.get('/kanban-requests', authenticateToken, getKanbanRequests);

// @route   PUT /api/maintenance/requests/:id/status
// @desc    Update request status
// @access  Private (Role-based permissions)
router.put('/requests/:id/status', authenticateToken, updateRequestStatus);

// @route   PUT /api/maintenance/requests/:id/assign
// @desc    Assign technician to request
// @access  Private (Managers, Admins, Technicians for self-assign)
router.put('/requests/:id/assign', authenticateToken, assignTechnician);

// @route   POST /api/maintenance/recommend-technician
// @desc    Get technician recommendations using Smart Workload Balancer
// @access  Private (Managers, Admins)
router.post('/recommend-technician', authenticateToken, authorizeRoles('Admin', 'Manager'), recommendTechnician);

// @route   GET /api/maintenance/requests/:id/worklog
// @desc    Get work log for a request
// @access  Private (All authenticated users)
router.get('/requests/:id/worklog', authenticateToken, getRequestWorkLog);

// @route   POST /api/maintenance/requests/:id/worklog
// @desc    Add work log entry
// @access  Private (All authenticated users)
router.post('/requests/:id/worklog', authenticateToken, addWorkLogEntry);

// @route   GET /api/maintenance/dashboard-analytics
// @desc    Get dashboard analytics data
// @access  Private (All authenticated users)
router.get('/dashboard-analytics', authenticateToken, getDashboardAnalytics);

// @route   GET /api/maintenance/preventive-triggers
// @desc    Get preventive maintenance triggers
// @access  Private (Managers, Admins)
router.get('/preventive-triggers', authenticateToken, authorizeRoles('Admin', 'Manager'), getPreventiveTriggers);

// @route   POST /api/maintenance/schedule-preventive
// @desc    Schedule preventive maintenance
// @access  Private (Managers, Admins)
router.post('/schedule-preventive', authenticateToken, authorizeRoles('Admin', 'Manager'), schedulePreventiveMaintenance);

module.exports = router;