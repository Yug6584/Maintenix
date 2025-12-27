require('dotenv').config();
const mongoose = require('mongoose');
const Equipment = require('../models/Equipment');
const ServiceHistory = require('../models/ServiceHistory');

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('MongoDB Connected for seeding');
  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exit(1);
  }
};

const officeEquipment = [
  {
    id: 'EQ-OFF-001',
    name: 'Office Printer',
    uniqueCode: 'PR-01',
    department: 'Office',
    location: 'Admin Office',
    purchasedOn: new Date('2022-03-15'),
    healthScore: 75,
    status: 'Active'
  },
  {
    id: 'EQ-OFF-002',
    name: 'Office Printer',
    uniqueCode: 'PR-02',
    department: 'Office',
    location: 'HR Office',
    purchasedOn: new Date('2023-01-10'),
    healthScore: 85,
    status: 'Active'
  },
  {
    id: 'EQ-OFF-003',
    name: 'Desktop Computer',
    uniqueCode: 'PC-01',
    department: 'Office',
    location: 'Accounts',
    purchasedOn: new Date('2021-08-20'),
    healthScore: 70,
    status: 'Active'
  },
  {
    id: 'EQ-OFF-004',
    name: 'Desktop Computer',
    uniqueCode: 'PC-02',
    department: 'Office',
    location: 'Reception',
    purchasedOn: new Date('2021-08-20'),
    healthScore: 68,
    status: 'Active'
  },
  {
    id: 'EQ-OFF-005',
    name: 'Laptop',
    uniqueCode: 'LAP-01',
    department: 'Office',
    location: 'IT Manager',
    purchasedOn: new Date('2024-02-05'),
    healthScore: 95,
    status: 'Active'
  },
  {
    id: 'EQ-OFF-006',
    name: 'Network Router',
    uniqueCode: 'RT-01',
    department: 'Office',
    location: 'Server Room',
    purchasedOn: new Date('2022-06-11'),
    healthScore: 80,
    status: 'Active'
  },
  {
    id: 'EQ-OFF-007',
    name: 'Air Conditioner',
    uniqueCode: 'AC-01',
    department: 'Office',
    location: 'Conference Room',
    purchasedOn: new Date('2020-05-01'),
    healthScore: 60,
    status: 'Under Maintenance'
  }
];

const productionEquipment = [
  {
    id: 'EQ-PROD-001',
    name: 'CNC Machine',
    uniqueCode: 'CNC-01',
    department: 'Production Unit',
    location: 'Production Floor A',
    purchasedOn: new Date('2019-09-12'),
    healthScore: 85,
    status: 'Active'
  },
  {
    id: 'EQ-PROD-002',
    name: 'CNC Machine',
    uniqueCode: 'CNC-02',
    department: 'Production Unit',
    location: 'Production Floor B',
    purchasedOn: new Date('2020-11-18'),
    healthScore: 88,
    status: 'Active'
  },
  {
    id: 'EQ-PROD-003',
    name: 'Conveyor Belt',
    uniqueCode: 'CON-01',
    department: 'Production Unit',
    location: 'Assembly Line',
    purchasedOn: new Date('2018-07-22'),
    healthScore: 72,
    status: 'Active'
  },
  {
    id: 'EQ-PROD-004',
    name: 'Hydraulic Press',
    uniqueCode: 'HP-01',
    department: 'Production Unit',
    location: 'Press Section',
    purchasedOn: new Date('2017-04-09'),
    healthScore: 65,
    status: 'Active'
  },
  {
    id: 'EQ-PROD-005',
    name: 'Air Compressor',
    uniqueCode: 'ACMP-01',
    department: 'Production Unit',
    location: 'Utility Room',
    purchasedOn: new Date('2021-01-14'),
    healthScore: 78,
    status: 'Active'
  },
  {
    id: 'EQ-PROD-006',
    name: 'Electric Motor',
    uniqueCode: 'EM-01',
    department: 'Production Unit',
    location: 'Packaging Unit',
    purchasedOn: new Date('2022-10-30'),
    healthScore: 90,
    status: 'Active'
  },
  {
    id: 'EQ-PROD-007',
    name: 'Electrical Control Panel',
    uniqueCode: 'ECP-01',
    department: 'Production Unit',
    location: 'Control Room',
    purchasedOn: new Date('2019-12-05'),
    healthScore: 82,
    status: 'Active'
  }
];

const serviceHistory = [
  // CNC-01 service records
  {
    id: 'SH-001',
    equipmentId: 'EQ-PROD-001',
    serviceDate: new Date('2023-01-15'),
    type: 'Preventive',
    issueActivity: 'Monthly lubrication & calibration',
    technician: 'Suresh Mehta',
    duration: '2 hrs',
    status: 'Completed'
  },
  {
    id: 'SH-002',
    equipmentId: 'EQ-PROD-001',
    serviceDate: new Date('2023-06-02'),
    type: 'Corrective',
    issueActivity: 'Spindle vibration issue',
    technician: 'Suresh Mehta',
    duration: '5 hrs',
    status: 'Completed'
  },
  {
    id: 'SH-003',
    equipmentId: 'EQ-PROD-001',
    serviceDate: new Date('2023-11-18'),
    type: 'Corrective',
    issueActivity: 'Oil leakage detected',
    technician: 'Rakesh Kumar',
    duration: '4 hrs',
    status: 'Completed'
  },
  {
    id: 'SH-004',
    equipmentId: 'EQ-PROD-001',
    serviceDate: new Date('2024-02-12'),
    type: 'Preventive',
    issueActivity: 'Sensor alignment check',
    technician: 'Suresh Mehta',
    duration: '2 hrs',
    status: 'Completed'
  },
  // PR-01 service records
  {
    id: 'SH-005',
    equipmentId: 'EQ-OFF-001',
    serviceDate: new Date('2023-03-10'),
    type: 'Corrective',
    issueActivity: 'Paper jam issue',
    technician: 'Pooja Shah',
    duration: '1 hr',
    status: 'Completed'
  },
  {
    id: 'SH-006',
    equipmentId: 'EQ-OFF-001',
    serviceDate: new Date('2023-09-21'),
    type: 'Preventive',
    issueActivity: 'Roller cleaning & toner check',
    technician: 'Pooja Shah',
    duration: '1 hr',
    status: 'Completed'
  },
  {
    id: 'SH-007',
    equipmentId: 'EQ-OFF-001',
    serviceDate: new Date('2024-01-05'),
    type: 'Corrective',
    issueActivity: 'Network connectivity issue',
    technician: 'Pooja Shah',
    duration: '2 hrs',
    status: 'Completed'
  },
  // AC-01 service records
  {
    id: 'SH-008',
    equipmentId: 'EQ-OFF-007',
    serviceDate: new Date('2022-05-20'),
    type: 'Preventive',
    issueActivity: 'Gas pressure check',
    technician: 'Electrical Team',
    duration: '2 hrs',
    status: 'Completed'
  },
  {
    id: 'SH-009',
    equipmentId: 'EQ-OFF-007',
    serviceDate: new Date('2023-04-11'),
    type: 'Corrective',
    issueActivity: 'Cooling efficiency low',
    technician: 'Electrical Team',
    duration: '3 hrs',
    status: 'Completed'
  },
  {
    id: 'SH-010',
    equipmentId: 'EQ-OFF-007',
    serviceDate: new Date('2024-03-08'),
    type: 'Corrective',
    issueActivity: 'Compressor failure',
    technician: 'Electrical Team',
    duration: '6 hrs',
    status: 'In Progress'
  },
  // CON-01 service records
  {
    id: 'SH-011',
    equipmentId: 'EQ-PROD-003',
    serviceDate: new Date('2023-02-14'),
    type: 'Preventive',
    issueActivity: 'Belt tension adjustment',
    technician: 'Mechanical Team',
    duration: '2 hrs',
    status: 'Completed'
  },
  {
    id: 'SH-012',
    equipmentId: 'EQ-PROD-003',
    serviceDate: new Date('2023-08-19'),
    type: 'Corrective',
    issueActivity: 'Belt misalignment',
    technician: 'Mechanical Team',
    duration: '4 hrs',
    status: 'Completed'
  },
  {
    id: 'SH-013',
    equipmentId: 'EQ-PROD-003',
    serviceDate: new Date('2024-01-22'),
    type: 'Preventive',
    issueActivity: 'Roller lubrication',
    technician: 'Mechanical Team',
    duration: '2 hrs',
    status: 'Completed'
  }
];

const seedDatabase = async () => {
  try {
    await connectDB();

    // Clear existing data
    await Equipment.deleteMany({});
    await ServiceHistory.deleteMany({});
    console.log('Cleared existing data');

    // Insert equipment
    await Equipment.insertMany([...officeEquipment, ...productionEquipment]);
    console.log('Equipment data seeded');

    // Insert service history
    await ServiceHistory.insertMany(serviceHistory);
    console.log('Service history data seeded');

    console.log('Database seeding completed successfully');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
};

seedDatabase();
