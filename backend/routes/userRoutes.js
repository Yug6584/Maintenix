const express = require('express');
const router = express.Router();
const User = require('../models/User');
const { authenticateToken } = require('../middleware/auth');

// Get all users (Admin only)
router.get('/', authenticateToken, async (req, res) => {
  try {
    // Check if user is admin
    if (req.user.role !== 'Admin') {
      return res.status(403).json({ message: 'Access denied. Admin only.' });
    }

    const users = await User.find({}, '-password').sort({ createdAt: -1 });
    res.json(users);
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Add new user (Admin only)
router.post('/', authenticateToken, async (req, res) => {
  try {
    // Check if user is admin
    if (req.user.role !== 'Admin') {
      return res.status(403).json({ message: 'Access denied. Admin only.' });
    }

    const { name, email, role, department, employeeId, phone, joinDate } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ 
      $or: [{ email }, { employeeId }] 
    });
    
    if (existingUser) {
      return res.status(400).json({ 
        message: 'User with this email or employee ID already exists' 
      });
    }

    // Generate employee ID if not provided
    let finalEmployeeId = employeeId;
    if (!finalEmployeeId) {
      const prefix = department === 'Office' ? 'OFF' : 'PROD';
      const count = await User.countDocuments({ department }) + 1;
      finalEmployeeId = `${prefix}${count.toString().padStart(3, '0')}`;
    }

    // Create new user with default password
    const newUser = new User({
      name,
      email,
      password: 'defaultPassword123', // Default password - should be changed on first login
      role,
      department,
      employeeId: finalEmployeeId,
      phone,
      joinDate: joinDate || new Date(),
      isActive: true,
      createdAt: new Date()
    });

    await newUser.save();

    // Return user without password
    const userResponse = newUser.toObject();
    delete userResponse.password;

    res.status(201).json(userResponse);
  } catch (error) {
    console.error('Add user error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Delete user (Admin only)
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    // Check if user is admin
    if (req.user.role !== 'Admin') {
      return res.status(403).json({ message: 'Access denied. Admin only.' });
    }

    const userId = req.params.id;

    // Prevent admin from deleting themselves
    if (userId === req.user.userId) {
      return res.status(400).json({ message: 'Cannot delete your own account' });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    await User.findByIdAndDelete(userId);
    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    console.error('Delete user error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update user (Admin only)
router.put('/:id', authenticateToken, async (req, res) => {
  try {
    // Check if user is admin
    if (req.user.role !== 'Admin') {
      return res.status(403).json({ message: 'Access denied. Admin only.' });
    }

    const userId = req.params.id;
    const { name, email, role, department, employeeId, phone, isActive } = req.body;

    // Check if email or employeeId is already taken by another user
    const existingUser = await User.findOne({
      _id: { $ne: userId },
      $or: [{ email }, { employeeId }]
    });

    if (existingUser) {
      return res.status(400).json({
        message: 'Email or Employee ID already taken by another user'
      });
    }

    const updatedUser = await User.findByIdAndUpdate(
      userId,
      {
        name,
        email,
        role,
        department,
        employeeId,
        phone,
        isActive,
        updatedAt: new Date()
      },
      { new: true, select: '-password' }
    );

    if (!updatedUser) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json(updatedUser);
  } catch (error) {
    console.error('Update user error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get user statistics
router.get('/stats', authenticateToken, async (req, res) => {
  try {
    // Check if user is admin
    if (req.user.role !== 'Admin') {
      return res.status(403).json({ message: 'Access denied. Admin only.' });
    }

    const stats = await User.aggregate([
      {
        $group: {
          _id: null,
          totalUsers: { $sum: 1 },
          activeUsers: { $sum: { $cond: ['$isActive', 1, 0] } },
          officeUsers: { $sum: { $cond: [{ $eq: ['$department', 'Office'] }, 1, 0] } },
          productionUsers: { $sum: { $cond: [{ $eq: ['$department', 'Production'] }, 1, 0] } },
          adminCount: { $sum: { $cond: [{ $eq: ['$role', 'Admin'] }, 1, 0] } },
          managerCount: { $sum: { $cond: [{ $eq: ['$role', 'Manager'] }, 1, 0] } },
          technicianCount: { $sum: { $cond: [{ $eq: ['$role', 'Technician'] }, 1, 0] } },
          employeeCount: { $sum: { $cond: [{ $eq: ['$role', 'Employee'] }, 1, 0] } }
        }
      }
    ]);

    res.json(stats[0] || {
      totalUsers: 0,
      activeUsers: 0,
      officeUsers: 0,
      productionUsers: 0,
      adminCount: 0,
      managerCount: 0,
      technicianCount: 0,
      employeeCount: 0
    });
  } catch (error) {
    console.error('Get user stats error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;