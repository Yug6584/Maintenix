const express = require('express');
const router = express.Router();
const {
  getAllServiceHistory,
  getServiceHistoryByEquipmentId,
} = require('../controllers/serviceHistoryController');

// GET all service history
router.get('/', getAllServiceHistory);

// GET service history by equipment ID
router.get('/equipment/:equipmentId', getServiceHistoryByEquipmentId);

module.exports = router;
