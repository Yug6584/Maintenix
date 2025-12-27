const jwt = require('jsonwebtoken');
const { validationResult } = require('express-validator');
const User = require('../models/User');

// Generate JWT token
const generateToken = (userId) => {
  return jwt.sign(
    { userId },
    process.env.JWT_SECRET || 'fallback-secret-key',
    { expiresIn: process.env.JWT_EXPIRE || '24h' }
  );
};

// Get role-based redirect URL
const getRoleRedirectUrl = (role) => {
  const redirectUrls = {
    'Admin': '/admin/dashboard',
    'Manager': '/manager/dashboard',
    'Technician': '/technician/dashboard',
    'Employee': '/employee/dashboard'
  };
  return redirectUrls[role] || '/dashboard';
};

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
const login = async (req, res) => {
  try {
    console.log('Login attempt:', req.body.email);
    
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      console.log('Validation errors:', errors.array());
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required'
      });
    }

    // Check if user exists
    const user = await User.findOne({ email }).select('+password +loginAttempts +lockUntil');
    if (!user) {
      console.log('User not found:', email);
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password',
        remainingAttempts: null
      });
    }

    console.log('User found:', user.name, 'Role:', user.role);

    // Check if account is locked
    if (user.isLocked) {
      const lockTimeRemaining = Math.ceil((user.lockUntil - Date.now()) / 1000 / 60); // minutes
      console.log('Account locked for:', lockTimeRemaining, 'minutes');
      return res.status(423).json({
        success: false,
        message: `Account is temporarily locked due to too many failed login attempts. Please try again in ${lockTimeRemaining} minute(s).`,
        isLocked: true,
        lockTimeRemaining: lockTimeRemaining
      });
    }

    // Check if user is active
    if (!user.isActive) {
      console.log('User inactive:', email);
      return res.status(401).json({
        success: false,
        message: 'Account is deactivated. Please contact administrator.',
        remainingAttempts: null
      });
    }

    // Verify password
    const isPasswordValid = await user.comparePassword(password);
    console.log('Password valid:', isPasswordValid);
    
    if (!isPasswordValid) {
      // Increment login attempts
      await user.incLoginAttempts();
      
      // Calculate remaining attempts
      const currentAttempts = (user.loginAttempts || 0) + 1;
      const remainingAttempts = Math.max(0, 5 - currentAttempts);
      
      let message = 'Invalid email or password';
      if (remainingAttempts > 0) {
        message += `. ${remainingAttempts} attempt(s) remaining before account lockout.`;
      } else {
        message = 'Account has been temporarily locked due to too many failed login attempts. Please try again in 5 minutes.';
      }
      
      console.log('Invalid password. Remaining attempts:', remainingAttempts);
      
      return res.status(401).json({
        success: false,
        message: message,
        remainingAttempts: remainingAttempts,
        isLocked: remainingAttempts === 0
      });
    }

    // Reset login attempts on successful login
    if (user.loginAttempts && user.loginAttempts > 0) {
      await user.resetLoginAttempts();
    }

    // Update last login
    user.lastLogin = new Date();
    await user.save();

    // Generate token
    const token = generateToken(user._id);
    console.log('Token generated for user:', user.name);

    // Get redirect URL based on role
    const redirectUrl = getRoleRedirectUrl(user.role);

    const responseData = {
      success: true,
      message: 'Login successful',
      data: {
        token,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          department: user.department,
          teamId: user.teamId,
          specialization: user.specialization,
          lastLogin: user.lastLogin
        },
        redirectUrl
      }
    };

    console.log('Login successful for:', user.name, 'Role:', user.role);
    res.status(200).json(responseData);

  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during login',
      remainingAttempts: null
    });
  }
};

// @desc    Get current user profile
// @route   GET /api/auth/profile
// @access  Private
const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    
    res.status(200).json({
      success: true,
      data: {
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          department: user.department,
          teamId: user.teamId,
          specialization: user.specialization,
          lastLogin: user.lastLogin,
          createdAt: user.createdAt
        }
      }
    });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching profile'
    });
  }
};

// @desc    Logout user (client-side token removal)
// @route   POST /api/auth/logout
// @access  Private
const logout = async (req, res) => {
  try {
    res.status(200).json({
      success: true,
      message: 'Logout successful'
    });
  } catch (error) {
    console.error('Logout error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during logout'
    });
  }
};

module.exports = {
  login,
  getProfile,
  logout
};