const mongoose = require('mongoose');
const User = require('../models/User');
require('dotenv').config();

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/maintenix');
    console.log('MongoDB connected for user check');
  } catch (error) {
    console.error('Database connection error:', error);
    process.exit(1);
  }
};

const checkUsers = async () => {
  try {
    const admin = await User.findOne({ email: 'admin@maintenix.com' });
    console.log('Admin user found:', admin ? 'YES' : 'NO');
    
    if (admin) {
      console.log('Admin details:');
      console.log('- Name:', admin.name);
      console.log('- Email:', admin.email);
      console.log('- Role:', admin.role);
      console.log('- IsActive:', admin.isActive);
      console.log('- LoginAttempts:', admin.loginAttempts);
      console.log('- IsLocked:', admin.isLocked);
      
      // Test password comparison
      const isPasswordValid = await admin.comparePassword('admin123');
      console.log('- Password "admin123" valid:', isPasswordValid);
    }
    
    const totalUsers = await User.countDocuments();
    console.log('\nTotal users in database:', totalUsers);
    
    const usersByRole = await User.aggregate([
      { $group: { _id: '$role', count: { $sum: 1 } } }
    ]);
    console.log('Users by role:', usersByRole);
    
  } catch (error) {
    console.error('Error checking users:', error);
  }
};

const runCheck = async () => {
  await connectDB();
  await checkUsers();
  await mongoose.connection.close();
  console.log('\nDatabase connection closed');
  process.exit(0);
};

runCheck();