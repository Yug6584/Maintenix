const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const User = require('../models/User');

const seedUsers = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/maintenix');
    console.log('Connected to MongoDB');

    // Clear existing users
    await User.deleteMany({});
    console.log('Cleared existing users');

    // Sample users for testing
    const users = [
      {
        name: 'John Admin',
        email: 'admin@maintenix.com',
        password: 'admin123',
        role: 'Admin'
      },
      {
        name: 'Sarah Manager',
        email: 'manager@maintenix.com',
        password: 'manager123',
        role: 'Manager'
      },
      {
        name: 'Mike Technician',
        email: 'technician@maintenix.com',
        password: 'tech123',
        role: 'Technician'
      },
      {
        name: 'Lisa Employee',
        email: 'employee@maintenix.com',
        password: 'emp123',
        role: 'Employee'
      }
    ];

    // Create users
    for (const userData of users) {
      const user = new User(userData);
      await user.save();
      console.log(`Created user: ${user.name} (${user.role})`);
    }

    console.log('\n✅ Sample users created successfully!');
    console.log('\nLogin credentials:');
    console.log('Admin: admin@maintenix.com / admin123');
    console.log('Manager: manager@maintenix.com / manager123');
    console.log('Technician: technician@maintenix.com / tech123');
    console.log('Employee: employee@maintenix.com / emp123');

    process.exit(0);
  } catch (error) {
    console.error('Error seeding users:', error);
    process.exit(1);
  }
};

seedUsers();