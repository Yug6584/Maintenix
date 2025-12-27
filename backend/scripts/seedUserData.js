const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
require('dotenv').config();

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/maintenix');
    console.log('MongoDB connected for seeding');
  } catch (error) {
    console.error('Database connection error:', error);
    process.exit(1);
  }
};

const seedUsers = async () => {
  try {
    // Clear existing users (except admin)
    await User.deleteMany({ role: { $ne: 'Admin' } });
    console.log('Cleared existing users (kept admin)');

    // Office Department Users (10 total)
    const officeUsers = [
      // Managers (2)
      { name: 'Sarah Johnson', email: 'sarah.johnson@maintenix.com', role: 'Manager', department: 'Office', employeeId: 'OFF001', phone: '+1-555-0101' },
      { name: 'Michael Chen', email: 'michael.chen@maintenix.com', role: 'Manager', department: 'Office', employeeId: 'OFF002', phone: '+1-555-0102' },
      
      // Employees (8)
      { name: 'Emily Davis', email: 'emily.davis@maintenix.com', role: 'Employee', department: 'Office', employeeId: 'OFF003', phone: '+1-555-0103' },
      { name: 'Robert Wilson', email: 'robert.wilson@maintenix.com', role: 'Employee', department: 'Office', employeeId: 'OFF004', phone: '+1-555-0104' },
      { name: 'Jessica Brown', email: 'jessica.brown@maintenix.com', role: 'Employee', department: 'Office', employeeId: 'OFF005', phone: '+1-555-0105' },
      { name: 'David Miller', email: 'david.miller@maintenix.com', role: 'Employee', department: 'Office', employeeId: 'OFF006', phone: '+1-555-0106' },
      { name: 'Lisa Garcia', email: 'lisa.garcia@maintenix.com', role: 'Employee', department: 'Office', employeeId: 'OFF007', phone: '+1-555-0107' },
      { name: 'James Rodriguez', email: 'james.rodriguez@maintenix.com', role: 'Employee', department: 'Office', employeeId: 'OFF008', phone: '+1-555-0108' },
      { name: 'Amanda Taylor', email: 'amanda.taylor@maintenix.com', role: 'Employee', department: 'Office', employeeId: 'OFF009', phone: '+1-555-0109' },
      { name: 'Christopher Lee', email: 'christopher.lee@maintenix.com', role: 'Employee', department: 'Office', employeeId: 'OFF010', phone: '+1-555-0110' }
    ];

    // Production Department Users (40 total)
    const productionUsers = [
      // Managers (4)
      { name: 'Mark Anderson', email: 'mark.anderson@maintenix.com', role: 'Manager', department: 'Production', employeeId: 'PROD001', phone: '+1-555-0201' },
      { name: 'Jennifer White', email: 'jennifer.white@maintenix.com', role: 'Manager', department: 'Production', employeeId: 'PROD002', phone: '+1-555-0202' },
      { name: 'Thomas Martinez', email: 'thomas.martinez@maintenix.com', role: 'Manager', department: 'Production', employeeId: 'PROD003', phone: '+1-555-0203' },
      { name: 'Karen Thompson', email: 'karen.thompson@maintenix.com', role: 'Manager', department: 'Production', employeeId: 'PROD004', phone: '+1-555-0204' },
      
      // Technicians (12)
      { name: 'John Smith', email: 'john.smith@maintenix.com', role: 'Technician', department: 'Production', employeeId: 'PROD005', phone: '+1-555-0205' },
      { name: 'Mike Johnson', email: 'mike.johnson@maintenix.com', role: 'Technician', department: 'Production', employeeId: 'PROD006', phone: '+1-555-0206' },
      { name: 'David Wilson', email: 'david.wilson@maintenix.com', role: 'Technician', department: 'Production', employeeId: 'PROD007', phone: '+1-555-0207' },
      { name: 'Sarah Davis', email: 'sarah.davis@maintenix.com', role: 'Technician', department: 'Production', employeeId: 'PROD008', phone: '+1-555-0208' },
      { name: 'Robert Brown', email: 'robert.brown@maintenix.com', role: 'Technician', department: 'Production', employeeId: 'PROD009', phone: '+1-555-0209' },
      { name: 'Lisa Garcia', email: 'lisa.garcia.tech@maintenix.com', role: 'Technician', department: 'Production', employeeId: 'PROD010', phone: '+1-555-0210' },
      { name: 'Alex Chen', email: 'alex.chen@maintenix.com', role: 'Technician', department: 'Production', employeeId: 'PROD011', phone: '+1-555-0211' },
      { name: 'Emma Taylor', email: 'emma.taylor@maintenix.com', role: 'Technician', department: 'Production', employeeId: 'PROD012', phone: '+1-555-0212' },
      { name: 'James Wilson', email: 'james.wilson@maintenix.com', role: 'Technician', department: 'Production', employeeId: 'PROD013', phone: '+1-555-0213' },
      { name: 'Amy Rodriguez', email: 'amy.rodriguez@maintenix.com', role: 'Technician', department: 'Production', employeeId: 'PROD014', phone: '+1-555-0214' },
      { name: 'Kevin Martinez', email: 'kevin.martinez@maintenix.com', role: 'Technician', department: 'Production', employeeId: 'PROD015', phone: '+1-555-0215' },
      { name: 'Rachel Thompson', email: 'rachel.thompson@maintenix.com', role: 'Technician', department: 'Production', employeeId: 'PROD016', phone: '+1-555-0216' },
      
      // Employees (24)
      { name: 'Daniel Clark', email: 'daniel.clark@maintenix.com', role: 'Employee', department: 'Production', employeeId: 'PROD017', phone: '+1-555-0217' },
      { name: 'Michelle Lewis', email: 'michelle.lewis@maintenix.com', role: 'Employee', department: 'Production', employeeId: 'PROD018', phone: '+1-555-0218' },
      { name: 'Steven Walker', email: 'steven.walker@maintenix.com', role: 'Employee', department: 'Production', employeeId: 'PROD019', phone: '+1-555-0219' },
      { name: 'Nicole Hall', email: 'nicole.hall@maintenix.com', role: 'Employee', department: 'Production', employeeId: 'PROD020', phone: '+1-555-0220' },
      { name: 'Brian Allen', email: 'brian.allen@maintenix.com', role: 'Employee', department: 'Production', employeeId: 'PROD021', phone: '+1-555-0221' },
      { name: 'Stephanie Young', email: 'stephanie.young@maintenix.com', role: 'Employee', department: 'Production', employeeId: 'PROD022', phone: '+1-555-0222' },
      { name: 'Jason King', email: 'jason.king@maintenix.com', role: 'Employee', department: 'Production', employeeId: 'PROD023', phone: '+1-555-0223' },
      { name: 'Melissa Wright', email: 'melissa.wright@maintenix.com', role: 'Employee', department: 'Production', employeeId: 'PROD024', phone: '+1-555-0224' },
      { name: 'Ryan Lopez', email: 'ryan.lopez@maintenix.com', role: 'Employee', department: 'Production', employeeId: 'PROD025', phone: '+1-555-0225' },
      { name: 'Heather Hill', email: 'heather.hill@maintenix.com', role: 'Employee', department: 'Production', employeeId: 'PROD026', phone: '+1-555-0226' },
      { name: 'Justin Scott', email: 'justin.scott@maintenix.com', role: 'Employee', department: 'Production', employeeId: 'PROD027', phone: '+1-555-0227' },
      { name: 'Kimberly Green', email: 'kimberly.green@maintenix.com', role: 'Employee', department: 'Production', employeeId: 'PROD028', phone: '+1-555-0228' },
      { name: 'Brandon Adams', email: 'brandon.adams@maintenix.com', role: 'Employee', department: 'Production', employeeId: 'PROD029', phone: '+1-555-0229' },
      { name: 'Tiffany Baker', email: 'tiffany.baker@maintenix.com', role: 'Employee', department: 'Production', employeeId: 'PROD030', phone: '+1-555-0230' },
      { name: 'Gregory Gonzalez', email: 'gregory.gonzalez@maintenix.com', role: 'Employee', department: 'Production', employeeId: 'PROD031', phone: '+1-555-0231' },
      { name: 'Crystal Nelson', email: 'crystal.nelson@maintenix.com', role: 'Employee', department: 'Production', employeeId: 'PROD032', phone: '+1-555-0232' },
      { name: 'Tyler Carter', email: 'tyler.carter@maintenix.com', role: 'Employee', department: 'Production', employeeId: 'PROD033', phone: '+1-555-0233' },
      { name: 'Vanessa Mitchell', email: 'vanessa.mitchell@maintenix.com', role: 'Employee', department: 'Production', employeeId: 'PROD034', phone: '+1-555-0234' },
      { name: 'Aaron Perez', email: 'aaron.perez@maintenix.com', role: 'Employee', department: 'Production', employeeId: 'PROD035', phone: '+1-555-0235' },
      { name: 'Samantha Roberts', email: 'samantha.roberts@maintenix.com', role: 'Employee', department: 'Production', employeeId: 'PROD036', phone: '+1-555-0236' },
      { name: 'Nathan Turner', email: 'nathan.turner@maintenix.com', role: 'Employee', department: 'Production', employeeId: 'PROD037', phone: '+1-555-0237' },
      { name: 'Brittany Phillips', email: 'brittany.phillips@maintenix.com', role: 'Employee', department: 'Production', employeeId: 'PROD038', phone: '+1-555-0238' },
      { name: 'Jeremy Campbell', email: 'jeremy.campbell@maintenix.com', role: 'Employee', department: 'Production', employeeId: 'PROD039', phone: '+1-555-0239' },
      { name: 'Danielle Parker', email: 'danielle.parker@maintenix.com', role: 'Employee', department: 'Production', employeeId: 'PROD040', phone: '+1-555-0240' }
    ];

    // Combine all users
    const allUsers = [...officeUsers, ...productionUsers];

    // Hash password and add additional fields
    const hashedPassword = await bcrypt.hash('defaultPassword123', 10);
    const currentDate = new Date();
    
    const usersToInsert = allUsers.map((user, index) => ({
      ...user,
      password: hashedPassword,
      isActive: true,
      loginAttempts: 0,
      lockUntil: null,
      joinDate: new Date(currentDate.getTime() - (Math.random() * 365 * 24 * 60 * 60 * 1000)), // Random join date within last year
      createdAt: currentDate,
      updatedAt: currentDate
    }));

    // Insert users
    await User.insertMany(usersToInsert);
    
    console.log(`Successfully seeded ${usersToInsert.length} users:`);
    console.log(`- Office Department: ${officeUsers.length} users`);
    console.log(`- Production Department: ${productionUsers.length} users`);
    console.log('Default password for all users: defaultPassword123');
    
  } catch (error) {
    console.error('Error seeding users:', error);
  }
};

const runSeed = async () => {
  await connectDB();
  await seedUsers();
  await mongoose.connection.close();
  console.log('Database connection closed');
  process.exit(0);
};

runSeed();