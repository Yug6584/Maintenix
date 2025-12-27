const mongoose = require('mongoose');
require('dotenv').config();

const User = require('../models/User');
const Department = require('../models/Department');
const MaintenanceTeam = require('../models/MaintenanceTeam');
const Equipment = require('../models/Equipment');
const MaintenanceRequest = require('../models/MaintenanceRequest');

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/maintenix');
    console.log('MongoDB connected for complete data seeding');
  } catch (error) {
    console.error('Database connection error:', error);
    process.exit(1);
  }
};

const seedCompleteData = async () => {
  try {
    console.log('Starting complete data seeding...');

    // Clear existing data
    await User.deleteMany({});
    await Department.deleteMany({});
    await MaintenanceTeam.deleteMany({});
    await Equipment.deleteMany({});
    await MaintenanceRequest.deleteMany({});
    console.log('Cleared existing data');

    // 1. Create Departments
    const departments = await Department.insertMany([
      {
        departmentName: 'Office',
        description: 'Administrative and office operations',
        isActive: true
      },
      {
        departmentName: 'Production',
        description: 'Manufacturing and production operations',
        isActive: true
      }
    ]);
    console.log('Created departments');

    // 2. Create Maintenance Teams
    const teams = await MaintenanceTeam.insertMany([
      {
        teamId: 'T01',
        teamName: 'Mechanical Team',
        specialization: 'Mechanical',
        isActive: true
      },
      {
        teamId: 'T02',
        teamName: 'Electrical Team',
        specialization: 'Electrical',
        isActive: true
      },
      {
        teamId: 'T03',
        teamName: 'IT Support Team',
        specialization: 'IT',
        isActive: true
      }
    ]);
    console.log('Created maintenance teams');

    // 3. Create Users (Admin, Managers, Technicians, Employees)
    const users = [];

    // Admin
    users.push({
      name: 'System Administrator',
      email: 'admin@maintenix.com',
      password: 'admin123',
      role: 'Admin',
      department: 'Office',
      isActive: true,
      loginAttempts: 0
    });

    // Managers
    users.push({
      name: 'John Manager',
      email: 'john.manager@maintenix.com',
      password: 'manager123',
      role: 'Manager',
      department: 'Production',
      isActive: true,
      loginAttempts: 0
    });

    // Technicians for each team
    const technicianNames = [
      'Mike Technician', 'Sarah Tech', 'David Repair',
      'Lisa Electric', 'Tom Voltage', 'Anna Circuit',
      'Chris IT', 'Emma Support', 'Ryan Network'
    ];

    const teamIds = ['T01', 'T02', 'T03'];
    technicianNames.forEach((name, index) => {
      const teamIndex = Math.floor(index / 3);
      users.push({
        name: name,
        email: `${name.toLowerCase().replace(' ', '.')}@maintenix.com`,
        password: 'tech123',
        role: 'Technician',
        department: 'Production',
        teamId: teamIds[teamIndex],
        specialization: teams[teamIndex].specialization,
        isActive: true,
        loginAttempts: 0
      });
    });

    // Office Employees (10)
    const officeEmployees = [
      'Alice Johnson', 'Bob Smith', 'Carol Davis', 'Daniel Wilson',
      'Eva Brown', 'Frank Miller', 'Grace Lee', 'Henry Taylor',
      'Ivy Anderson', 'Jack Thompson'
    ];

    officeEmployees.forEach(name => {
      users.push({
        name: name,
        email: `${name.toLowerCase().replace(' ', '.')}@maintenix.com`,
        password: 'emp123',
        role: 'Employee',
        department: 'Office',
        isActive: true,
        loginAttempts: 0
      });
    });

    // Production Employees (40)
    const productionEmployees = [];
    for (let i = 1; i <= 40; i++) {
      productionEmployees.push({
        name: `Production Worker ${i}`,
        email: `worker${i}@maintenix.com`,
        password: 'worker123',
        role: 'Employee',
        department: 'Production',
        isActive: true,
        loginAttempts: 0
      });
    }

    users.push(...productionEmployees);

    const createdUsers = [];
    for (const userData of users) {
      const user = new User(userData);
      const savedUser = await user.save();
      createdUsers.push(savedUser);
    }
    console.log(`Created ${createdUsers.length} users`);

    // 4. Create Equipment
    const equipment = [
      // Production Equipment
      {
        equipmentId: 'EQ-PROD-001',
        name: 'CNC Machine Alpha',
        uniqueCode: 'CNC-001',
        department: 'Production',
        location: 'Production Line A',
        category: 'Manufacturing',
        assignedTeamId: 'T01',
        healthScore: 75,
        purchasedOn: new Date('2020-01-15'),
        warrantyEndDate: new Date('2023-01-15'),
        specifications: {
          manufacturer: 'Haas Automation',
          model: 'VF-2SS',
          serialNumber: 'CNC001-2020',
          capacity: '1000kg',
          powerRating: '15kW'
        },
        commonIssues: ['Tool alignment error', 'Coolant leak', 'Spindle vibration']
      },
      {
        equipmentId: 'EQ-PROD-002',
        name: 'Hydraulic Press Beta',
        uniqueCode: 'HYD-002',
        department: 'Production',
        location: 'Production Line B',
        category: 'Manufacturing',
        assignedTeamId: 'T01',
        healthScore: 85,
        purchasedOn: new Date('2019-06-10'),
        warrantyEndDate: new Date('2022-06-10'),
        specifications: {
          manufacturer: 'Schuler Group',
          model: 'HP-500',
          serialNumber: 'HYD002-2019',
          capacity: '500 tons',
          powerRating: '25kW'
        },
        commonIssues: ['Hydraulic leak', 'Pressure drop', 'Seal failure']
      },
      {
        equipmentId: 'EQ-PROD-003',
        name: 'Air Compressor Gamma',
        uniqueCode: 'AIR-003',
        department: 'Production',
        location: 'Utility Room',
        category: 'Utility',
        assignedTeamId: 'T01',
        healthScore: 90,
        purchasedOn: new Date('2021-03-20'),
        warrantyEndDate: new Date('2024-03-20'),
        specifications: {
          manufacturer: 'Atlas Copco',
          model: 'GA-75',
          serialNumber: 'AIR003-2021',
          capacity: '75kW',
          powerRating: '75kW'
        },
        commonIssues: ['Filter clogging', 'Oil leak', 'Overheating']
      },
      {
        equipmentId: 'EQ-PROD-004',
        name: 'Electric Motor Delta',
        uniqueCode: 'MOT-004',
        department: 'Production',
        location: 'Production Line C',
        category: 'Electrical',
        assignedTeamId: 'T02',
        healthScore: 60,
        purchasedOn: new Date('2018-09-05'),
        warrantyEndDate: new Date('2021-09-05'),
        specifications: {
          manufacturer: 'Siemens',
          model: 'IE3-315',
          serialNumber: 'MOT004-2018',
          capacity: '200HP',
          powerRating: '150kW'
        },
        commonIssues: ['Motor overheating', 'Bearing noise', 'Vibration']
      },
      {
        equipmentId: 'EQ-PROD-005',
        name: 'Conveyor Belt System',
        uniqueCode: 'CNV-005',
        department: 'Production',
        location: 'Assembly Line',
        category: 'Manufacturing',
        assignedTeamId: 'T01',
        healthScore: 20,
        purchasedOn: new Date('2017-12-01'),
        warrantyEndDate: new Date('2020-12-01'),
        specifications: {
          manufacturer: 'Dorner Conveyors',
          model: 'CB-2200',
          serialNumber: 'CNV005-2017',
          capacity: '2000kg/hr',
          powerRating: '5kW'
        },
        commonIssues: ['Belt wear', 'Motor failure', 'Alignment issues']
      },

      // Office Equipment
      {
        equipmentId: 'EQ-OFF-001',
        name: 'Office Printer Main',
        uniqueCode: 'PRT-001',
        department: 'Office',
        location: 'Reception Area',
        category: 'Office Equipment',
        assignedTeamId: 'T03',
        healthScore: 80,
        purchasedOn: new Date('2022-01-10'),
        warrantyEndDate: new Date('2025-01-10'),
        specifications: {
          manufacturer: 'HP',
          model: 'LaserJet Pro M404n',
          serialNumber: 'PRT001-2022',
          capacity: '4800 pages/month',
          powerRating: '0.5kW'
        },
        commonIssues: ['Paper jam', 'Toner low', 'Network connectivity']
      },
      {
        equipmentId: 'EQ-OFF-002',
        name: 'Desktop Computer Lab',
        uniqueCode: 'PC-002',
        department: 'Office',
        location: 'IT Lab',
        category: 'IT Equipment',
        assignedTeamId: 'T03',
        healthScore: 95,
        purchasedOn: new Date('2023-05-15'),
        warrantyEndDate: new Date('2026-05-15'),
        specifications: {
          manufacturer: 'Dell',
          model: 'OptiPlex 7090',
          serialNumber: 'PC002-2023',
          capacity: '16GB RAM, 512GB SSD',
          powerRating: '0.3kW'
        },
        commonIssues: ['Slow performance', 'Software crashes', 'Hardware failure']
      },
      {
        equipmentId: 'EQ-OFF-003',
        name: 'Server Rack Alpha',
        uniqueCode: 'SRV-003',
        department: 'Office',
        location: 'Server Room',
        category: 'IT Equipment',
        assignedTeamId: 'T03',
        healthScore: 88,
        purchasedOn: new Date('2021-08-20'),
        warrantyEndDate: new Date('2024-08-20'),
        specifications: {
          manufacturer: 'HPE',
          model: 'ProLiant DL380',
          serialNumber: 'SRV003-2021',
          capacity: '64GB RAM, 4TB Storage',
          powerRating: '2kW'
        },
        commonIssues: ['Overheating', 'Disk failure', 'Network issues']
      },
      {
        equipmentId: 'EQ-OFF-004',
        name: 'HVAC System Office',
        uniqueCode: 'HVAC-004',
        department: 'Office',
        location: 'Rooftop',
        category: 'HVAC',
        assignedTeamId: 'T02',
        healthScore: 70,
        purchasedOn: new Date('2020-04-10'),
        warrantyEndDate: new Date('2023-04-10'),
        specifications: {
          manufacturer: 'Carrier',
          model: '50TCQ-036',
          serialNumber: 'HVAC004-2020',
          capacity: '36,000 BTU/hr',
          powerRating: '10kW'
        },
        commonIssues: ['Temperature control', 'Filter replacement', 'Refrigerant leak']
      },
      {
        equipmentId: 'EQ-OFF-005',
        name: 'Network Router Main',
        uniqueCode: 'NET-005',
        department: 'Office',
        location: 'Network Closet',
        category: 'IT Equipment',
        assignedTeamId: 'T03',
        healthScore: 85,
        purchasedOn: new Date('2022-11-05'),
        warrantyEndDate: new Date('2025-11-05'),
        specifications: {
          manufacturer: 'Cisco',
          model: 'ISR4331',
          serialNumber: 'NET005-2022',
          capacity: '1Gbps',
          powerRating: '0.1kW'
        },
        commonIssues: ['Network connectivity', 'Configuration errors', 'Port failure']
      }
    ];

    const createdEquipment = await Equipment.insertMany(equipment);
    console.log(`Created ${createdEquipment.length} equipment items`);

    // 5. Create Sample Maintenance Requests
    const admin = createdUsers.find(u => u.role === 'Admin');
    const employees = createdUsers.filter(u => u.role === 'Employee');
    const technicians = createdUsers.filter(u => u.role === 'Technician');

    const sampleRequests = [
      // New Requests
      {
        subject: 'CNC Machine calibration required',
        description: 'The CNC machine is producing parts with dimensional inaccuracies. Calibration needed.',
        requestType: 'Corrective',
        priority: 'High',
        status: 'New',
        equipmentId: 'EQ-PROD-001',
        selectedIssue: 'Tool alignment error',
        assignedTeamId: 'T01',
        requestedBy: employees[0]._id,
        mlPrediction: {
          failureRisk: 'High',
          confidence: 0.85,
          predictedAt: new Date(),
          inputData: {
            equipmentAge: 5,
            warrantyStatus: 'expired',
            healthScore: 75,
            breakdowns30d: 3,
            avgDailyUsage: 8.5
          }
        }
      },
      {
        subject: 'Air Compressor maintenance',
        description: 'Scheduled preventive maintenance for air compressor unit.',
        requestType: 'Preventive',
        priority: 'Medium',
        status: 'New',
        equipmentId: 'EQ-PROD-003',
        selectedIssue: 'Preventive Maintenance',
        assignedTeamId: 'T01',
        requestedBy: admin._id,
        scheduledDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
        isAutoGenerated: true,
        triggerReason: 'Scheduled'
      },
      {
        subject: 'Office Printer paper jam',
        description: 'Printer is frequently jamming and needs inspection.',
        requestType: 'Corrective',
        priority: 'Low',
        status: 'New',
        equipmentId: 'EQ-OFF-001',
        selectedIssue: 'Paper jam',
        assignedTeamId: 'T03',
        requestedBy: employees[1]._id
      },
      
      // In Progress Requests
      {
        subject: 'Electric Motor replacement',
        description: 'Motor showing signs of overheating and needs replacement.',
        requestType: 'Corrective',
        priority: 'High',
        status: 'In Progress',
        equipmentId: 'EQ-PROD-004',
        selectedIssue: 'Motor overheating',
        assignedTeamId: 'T02',
        assignedTechnicianId: technicians.find(t => t.teamId === 'T02')?._id,
        requestedBy: employees[2]._id,
        timeTracking: {
          startTime: new Date(Date.now() - 2 * 60 * 60 * 1000),
          totalTime: 120
        },
        workLog: [
          {
            timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000),
            action: 'Work Started',
            performedBy: technicians.find(t => t.teamId === 'T02')?._id,
            notes: 'Started motor inspection and diagnostics'
          }
        ]
      },
      {
        subject: 'Network Router configuration',
        description: 'Router needs reconfiguration after network upgrade.',
        requestType: 'Corrective',
        priority: 'Medium',
        status: 'In Progress',
        equipmentId: 'EQ-OFF-005',
        selectedIssue: 'Network connectivity',
        assignedTeamId: 'T03',
        assignedTechnicianId: technicians.find(t => t.teamId === 'T03')?._id,
        requestedBy: employees[4]._id,
        timeTracking: {
          startTime: new Date(Date.now() - 30 * 60 * 1000),
          totalTime: 30
        }
      },
      
      // Repaired Requests
      {
        subject: 'Hydraulic Press repair completed',
        description: 'Hydraulic system was leaking and has been repaired.',
        requestType: 'Corrective',
        priority: 'High',
        status: 'Repaired',
        equipmentId: 'EQ-PROD-002',
        selectedIssue: 'Hydraulic leak',
        assignedTeamId: 'T01',
        assignedTechnicianId: technicians.find(t => t.teamId === 'T01')?._id,
        requestedBy: employees[5]._id,
        completedAt: new Date(Date.now() - 24 * 60 * 60 * 1000),
        actualDuration: 4.5,
        completionNotes: 'Replaced hydraulic seals and tested system. All working normally.',
        workLog: [
          {
            timestamp: new Date(Date.now() - 25 * 60 * 60 * 1000),
            action: 'Work Started',
            performedBy: technicians.find(t => t.teamId === 'T01')?._id,
            notes: 'Started hydraulic system inspection'
          },
          {
            timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000),
            action: 'Work Completed',
            performedBy: technicians.find(t => t.teamId === 'T01')?._id,
            notes: 'Hydraulic seals replaced and system tested successfully'
          }
        ]
      },
      {
        subject: 'Desktop Computer upgrade',
        description: 'RAM upgrade completed for better performance.',
        requestType: 'Corrective',
        priority: 'Low',
        status: 'Repaired',
        equipmentId: 'EQ-OFF-002',
        selectedIssue: 'Slow performance',
        assignedTeamId: 'T03',
        assignedTechnicianId: technicians.find(t => t.teamId === 'T03')?._id,
        requestedBy: employees[7]._id,
        completedAt: new Date(Date.now() - 12 * 60 * 60 * 1000),
        actualDuration: 1.5,
        completionNotes: 'Upgraded RAM from 8GB to 16GB. System performance improved significantly.'
      },
      
      // Scrap Request
      {
        subject: 'Old Conveyor Belt - End of Life',
        description: 'Conveyor belt has reached end of operational life and needs replacement.',
        requestType: 'Corrective',
        priority: 'Critical',
        status: 'Scrap',
        equipmentId: 'EQ-PROD-005',
        selectedIssue: 'Belt wear',
        assignedTeamId: 'T01',
        requestedBy: employees[8]._id,
        completedAt: new Date(Date.now() - 48 * 60 * 60 * 1000),
        completionNotes: 'Equipment beyond repair. Marked for replacement with new conveyor system.'
      }
    ];

    // Insert requests one by one to trigger pre-save hooks
    const insertedRequests = [];
    for (const requestData of sampleRequests) {
      const request = new MaintenanceRequest(requestData);
      const savedRequest = await request.save();
      insertedRequests.push(savedRequest);
    }

    console.log(`Created ${insertedRequests.length} maintenance requests`);

    console.log('\n=== COMPLETE DATA SEEDING SUMMARY ===');
    console.log(`✓ Departments: ${departments.length}`);
    console.log(`✓ Maintenance Teams: ${teams.length}`);
    console.log(`✓ Users: ${createdUsers.length}`);
    console.log(`  - Admin: 1`);
    console.log(`  - Managers: 1`);
    console.log(`  - Technicians: 9`);
    console.log(`  - Office Employees: 10`);
    console.log(`  - Production Employees: 40`);
    console.log(`✓ Equipment: ${createdEquipment.length}`);
    console.log(`✓ Maintenance Requests: ${insertedRequests.length}`);
    console.log(`  - New: ${sampleRequests.filter(r => r.status === 'New').length}`);
    console.log(`  - In Progress: ${sampleRequests.filter(r => r.status === 'In Progress').length}`);
    console.log(`  - Repaired: ${sampleRequests.filter(r => r.status === 'Repaired').length}`);
    console.log(`  - Scrap: ${sampleRequests.filter(r => r.status === 'Scrap').length}`);
    console.log('\n=== LOGIN CREDENTIALS ===');
    console.log('Admin: admin@maintenix.com / admin123');
    console.log('Manager: john.manager@maintenix.com / manager123');
    console.log('Technician: mike.technician@maintenix.com / tech123');
    console.log('Employee: alice.johnson@maintenix.com / emp123');

  } catch (error) {
    console.error('Error seeding complete data:', error);
  }
};

const runSeed = async () => {
  await connectDB();
  await seedCompleteData();
  await mongoose.connection.close();
  console.log('\nDatabase connection closed');
  process.exit(0);
};

runSeed();