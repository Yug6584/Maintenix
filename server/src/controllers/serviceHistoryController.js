const ServiceHistory = require('../models/ServiceHistory');

// @desc    Get all service history
// @route   GET /api/service-history
// @access  Public
const getAllServiceHistory = async (req, res) => {
  try {
    const serviceHistory = await ServiceHistory.find({}).sort({ serviceDate: -1 });
    res.json(serviceHistory);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Get service history by equipment ID
// @route   GET /api/service-history/equipment/:equipmentId
// @access  Public
const getServiceHistoryByEquipmentId = async (req, res) => {
  try {
    const serviceHistory = await ServiceHistory.find({ 
      equipmentId: req.params.equipmentId 
    }).sort({ serviceDate: -1 });
    
    res.json(serviceHistory);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = {
  getAllServiceHistory,
  getServiceHistoryByEquipmentId,
};
