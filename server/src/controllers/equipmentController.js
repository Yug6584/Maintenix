const Equipment = require('../models/Equipment');

// Generate unique equipment ID
const generateEquipmentId = async (department) => {
  const prefix = department === 'Office' ? 'EQ-OFF' : 'EQ-PROD';
  
  // Find the highest number for this department
  const lastEquipment = await Equipment.findOne({ 
    id: new RegExp(`^${prefix}`) 
  }).sort({ id: -1 });
  
  let nextNumber = 1;
  if (lastEquipment) {
    const lastNumber = parseInt(lastEquipment.id.split('-')[2]);
    nextNumber = lastNumber + 1;
  }
  
  return `${prefix}-${String(nextNumber).padStart(3, '0')}`;
};

// @desc    Get all equipment
// @route   GET /api/equipment
// @access  Public
const getAllEquipment = async (req, res) => {
  try {
    const equipment = await Equipment.find({}).sort({ createdAt: -1 });
    res.json(equipment);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Get equipment by ID
// @route   GET /api/equipment/:id
// @access  Public
const getEquipmentById = async (req, res) => {
  try {
    const equipment = await Equipment.findOne({ id: req.params.id });
    
    if (!equipment) {
      return res.status(404).json({ message: 'Equipment not found' });
    }
    
    res.json(equipment);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Create new equipment
// @route   POST /api/equipment
// @access  Public
const createEquipment = async (req, res) => {
  try {
    const { name, uniqueCode, department, location, purchasedOn, healthScore, status } = req.body;
    
    // Check if unique code already exists
    const existingEquipment = await Equipment.findOne({ uniqueCode });
    if (existingEquipment) {
      return res.status(400).json({ message: 'This unique code is already in use' });
    }
    
    // Validate purchased date is not in the future
    const purchaseDate = new Date(purchasedOn);
    if (purchaseDate > new Date()) {
      return res.status(400).json({ message: 'Purchase date cannot be in the future' });
    }
    
    // Generate equipment ID
    const equipmentId = await generateEquipmentId(department);
    
    // Create equipment
    const equipment = await Equipment.create({
      id: equipmentId,
      name,
      uniqueCode,
      department,
      location,
      purchasedOn: purchaseDate,
      healthScore: healthScore || 100,
      status: status || 'Active',
    });
    
    res.status(201).json(equipment);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Check if unique code is available
// @route   GET /api/equipment/check-unique-code/:code
// @access  Public
const checkUniqueCode = async (req, res) => {
  try {
    const equipment = await Equipment.findOne({ uniqueCode: req.params.code });
    res.json({ available: !equipment });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = {
  getAllEquipment,
  getEquipmentById,
  createEquipment,
  checkUniqueCode,
};
