const express = require('express');
const router = express.Router();
const {
  getAllEquipment,
  getEquipmentById,
  createEquipment,
  checkUniqueCode,
} = require('../controllers/equipmentController');

// GET all equipment
router.get('/', getAllEquipment);

// Check unique code availability
router.get('/check-unique-code/:code', checkUniqueCode);

// GET equipment by ID
router.get('/:id', getEquipmentById);

// POST create new equipment
router.post('/', createEquipment);

module.exports = router;
