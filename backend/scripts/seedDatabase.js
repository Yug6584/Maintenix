const mongoose = require('mongoose');
require('dotenv').config();

// Import models
const User = require('../models/User');
const Department = require('../models/Department');
const MaintenanceTeam = require('../models/MaintenanceTeam');
const Equipment = require('../models/Equipment');
const MaintenanceRequest = require('../models/MaintenanceRequest');
const MaintenanceLog = require('../models/MaintenanceLog');

const seedDatabase = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/maintenix');
    console.log('Connected to MongoDB');

    // Clear existing data
    await User.deleteMany({});
    await Department.deleteMany({});
    await MaintenanceTeam.deleteMany({});
    await Equipment.deleteMany({});
    await MaintenanceRequest.deleteMany({});
    await MaintenanceLog.deleteMany({});
    console.log('Cleared existing data');

    // Create Departments
    const departments = await Department.create([
      {
        name: 'Manufacturing',
        description: 'Production and manufacturing operations'
      },
      {
        name: 'Facilities',
        description: 'Building and facility management'
      },
      {
        name: 'IT Infrastructure',
        description: 'Information technology systems and equipment'
      },
      {
        name: 'Quality Control',
        description: 'Quality assurance and testing'
      },
      {
        name: 'Warehouse',
        description: 'Storage and logistics operations'
      }
    ]);
    console.log('Created departments');

    // Create Users
    const users = await User.create([
      {
        name: 'John Admin',
        email: 'admin@maintenix.com',
        password: 'admin123',
        role: 'Admin',
        department: departments[0]._id,
        employeeId: 'EMP001',
        phone: '+1-555-0101'
      },
      {
        name: 'Sarah Manager',
        email: 'manager@maintenix.com',
        password: 'manager123',
        role: 'Manager',
        department: departments[0]._id,
        employeeId: 'EMP002',
        phone: '+1-555-0102'
      },
      {
        name: 'Mike Technician',
        email: 'technician@maintenix.com',
        password: 'tech123',
        role: 'Technician',
        department: departments[0]._id,
        employeeId: 'EMP003',
        phone: '+1-555-0103',
        skills: ['Electrical', 'Mechanical', 'HVAC']
      },
      {
        name: 'Lisa Employee',
        email: 'employee@maintenix.com',
        password: 'emp123',
        role: 'Employee',
        department: departments[1]._id,
        employeeId: 'EMP004',
        phone: '+1-555-0104'
      },
      {
        name: 'David Tech Lead',
        email: 'techLead@maintenix.com',
        password: 'lead123',
        role: 'Technician',
        department: departments[2]._id,
        employeeId: 'EMP005',
        phone: '+1-555-0105',
        skills: ['IT Systems', 'Network', 'Server Management']
      }
    ]);
    console.log('Created users');

    // Create Maintenance Teams
    const teams = await MaintenanceTeam.create([
      {
        name: 'Electrical Team',
        specialization: 'Electrical Systems and Components',
        description: 'Handles all electrical equipment maintenance',
        members: [
          { user: users[2]._id, role: 'Lead' },
          { user: users[3]._id, role: 'Member' }
        ]
      },
      {
        name: 'Mechanical Team',
        specialization: 'Mechanical Equipment and Machinery',
        description: 'Maintains mechanical systems and equipment',
        members: [
          { user: users[2]._id, role: 'Member' }
        ]
      },
      {
        name: 'HVAC Team',
        specialization: 'Heating, Ventilation, Air Conditioning',
        description: 'Climate control systems maintenance',
        members: [
          { user: users[2]._id, role: 'Member' }
        ]
      },
      {
        name: 'IT Support Team',
        specialization: 'Computer Systems and Networks',
        description: 'IT infrastructure and equipment support',
        members: [
          { user: users[4]._id, role: 'Lead' },
          { user: users[1]._id, role: 'Member' }
        ]
      }
    ]);
    console.log('Created maintenance teams');

    // Update users with team references
    await User.findByIdAndUpdate(users[2]._id, { 
      teams: [teams[0]._id, teams[1]._id, teams[2]._id] 
    });
    await User.findByIdAndUpdate(users[3]._id, { 
      teams: [teams[0]._id] 
    });
    await User.findByIdAndUpdate(users[4]._id, { 
      teams: [teams[3]._id] 
    });
    await User.findByIdAndUpdate(users[1]._id, { 
      teams: [teams[3]._id] 
    });

    // Create Equipment
    const equipment = await Equipment.create([
      {
        name: 'CNC Machine #1',
        serialNumber: 'CNC001',
        model: 'Haas VF-2',
        manufacturer: 'Haas Automation',
        category: 'Mechanical',
        purchaseDate: new Date('2022-01-15'),
        warrantyEndDate: new Date('2025-01-15'),
        location: 'Manufacturing Floor A',
        healthScore: 85,
        status: 'Active',
        department: departments[0]._id,
        assignedTeam: teams[1]._id,
        specifications: {
          power: '15 HP',
          dimensions: '84" x 54" x 84"',
          weight: '7,500 lbs'
        },
        maintenanceInterval: 90,
        nextMaintenanceDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) // 30 days from now
      },
      {
        name: 'Air Compressor Unit',
        serialNumber: 'AC001',
        model: 'Atlas Copco GA22',
        manufacturer: 'Atlas Copco',
        category: 'Mechanical',
        purchaseDate: new Date('2021-06-10'),
        warrantyEndDate: new Date('2024-06-10'),
        location: 'Manufacturing Floor B',
        healthScore: 92,
        status: 'Active',
        department: departments[0]._id,
        assignedTeam: teams[1]._id,
        specifications: {
          power: '30 HP',
          capacity: '125 CFM',
          pressure: '125 PSI'
        },
        maintenanceInterval: 60
      },
      {
        name: 'Server Rack #1',
        serialNumber: 'SRV001',
        model: 'Dell PowerEdge R740',
        manufacturer: 'Dell Technologies',
        category: 'IT',
        purchaseDate: new Date('2023-03-20'),
        warrantyEndDate: new Date('2026-03-20'),
        location: 'Data Center Room 1',
        healthScore: 98,
        status: 'Active',
        department: departments[2]._id,
        assignedTeam: teams[3]._id,
        specifications: {
          power: '750W',
          memory: '128GB RAM',
          storage: '2TB SSD'
        },
        maintenanceInterval: 180
      },
      {
        name: 'HVAC Unit North Building',
        serialNumber: 'HVAC001',
        model: 'Carrier 50TCQ',
        manufacturer: 'Carrier',
        category: 'HVAC',
        purchaseDate: new Date('2020-09-05'),
        warrantyEndDate: new Date('2023-09-05'),
        location: 'Building North - Rooftop',
        healthScore: 75,
        status: 'Active',
        department: departments[1]._id,
        assignedTeam: teams[2]._id,
        specifications: {
          capacity: '25 Tons',
          power: '460V 3-Phase',
          refrigerant: 'R-410A'
        },
        maintenanceInterval: 120
      },
      {
        name: 'Forklift Toyota 8FGU25',
        serialNumber: 'FL001',
        model: '8FGU25',
        manufacturer: 'Toyota',
        category: 'Vehicle',
        purchaseDate: new Date('2022-11-12'),
        warrantyEndDate: new Date('2025-11-12'),
        location: 'Warehouse A',
        healthScore: 88,
        status: 'Active',
        department: departments[4]._id,
        assignedTeam: teams[1]._id,
        specifications: {
          capacity: '5000 lbs',
          fuelType: 'Propane',
          liftHeight: '189 inches'
        },
        maintenanceInterval: 30
      }
    ]);
    console.log('Created equipment');

    // Create Maintenance Requests
    const requests = await MaintenanceRequest.create([
      {
        subject: 'CNC Machine calibration and inspection',
        description: 'Quarterly calibration check and precision measurement verification',
        requestType: 'Preventive',
        priority: 'Medium',
        status: 'New',
        equipment: equipment[0]._id,
        requestedBy: users[1]._id,
        assignedTeam: teams[1]._id,
        assignedTechnician: users[2]._id,
        scheduledDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
        estimatedDuration: 4.0,
        estimatedCost: 500
      },
      {
        subject: 'Air compressor filter replacement',
        description: 'Replace air filter and check oil levels',
        requestType: 'Preventive',
        priority: 'Low',
        status: 'In Progress',
        equipment: equipment[1]._id,
        requestedBy: users[2]._id,
        assignedTeam: teams[1]._id,
        assignedTechnician: users[2]._id,
        scheduledDate: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000), // 1 day ago
        startedAt: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 hours ago
        estimatedDuration: 2.0,
        estimatedCost: 150,
        partsUsed: [
          {
            name: 'Air Filter',
            partNumber: 'AF-125',
            quantity: 1,
            unitCost: 45,
            totalCost: 45
          }
        ]
      },
      {
        subject: 'Server maintenance and updates',
        description: 'Monthly server maintenance, security updates, and performance check',
        requestType: 'Preventive',
        priority: 'High',
        status: 'New',
        equipment: equipment[2]._id,
        requestedBy: users[4]._id,
        assignedTeam: teams[3]._id,
        assignedTechnician: users[4]._id,
        scheduledDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000), // 3 days from now
        estimatedDuration: 6.0,
        estimatedCost: 0
      },
      {
        subject: 'HVAC cooling system repair',
        description: 'Unit not cooling properly, suspected refrigerant leak',
        requestType: 'Corrective',
        priority: 'High',
        status: 'In Progress',
        equipment: equipment[3]._id,
        requestedBy: users[3]._id,
        assignedTeam: teams[2]._id,
        assignedTechnician: users[2]._id,
        scheduledDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), // 2 days ago
        startedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000), // 1 day ago
        estimatedDuration: 8.0,
        estimatedCost: 1200
      },
      {
        subject: 'Forklift brake inspection completed',
        description: 'Monthly brake system inspection and maintenance',
        requestType: 'Preventive',
        priority: 'Medium',
        status: 'Completed',
        equipment: equipment[4]._id,
        requestedBy: users[1]._id,
        assignedTeam: teams[1]._id,
        assignedTechnician: users[2]._id,
        scheduledDate: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000), // 5 days ago
        startedAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000), // 4 days ago
        completedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000), // 3 days ago
        estimatedDuration: 3.0,
        actualDuration: 2.5,
        estimatedCost: 200,
        actualCost: 180,
        workPerformed: 'Inspected brake pads, replaced worn brake pads, tested brake system functionality',
        partsUsed: [
          {
            name: 'Brake Pads Set',
            partNumber: 'BP-8FGU25',
            quantity: 1,
            unitCost: 120,
            totalCost: 120
          }
        ]
      }
    ]);
    console.log('Created maintenance requests');

    // Create Maintenance Logs
    const logs = await MaintenanceLog.create([
      {
        maintenanceRequest: requests[1]._id,
        equipment: equipment[1]._id,
        action: 'Work started on air compressor maintenance',
        description: 'Began filter replacement procedure',
        actionType: 'Work Started',
        performedBy: users[2]._id,
        timeSpent: 30
      },
      {
        maintenanceRequest: requests[3]._id,
        equipment: equipment[3]._id,
        action: 'Diagnosed cooling system failure',
        description: 'Found refrigerant leak in evaporator coil',
        actionType: 'Comment',
        performedBy: users[2]._id,
        timeSpent: 120
      },
      {
        maintenanceRequest: requests[3]._id,
        equipment: equipment[3]._id,
        action: 'Ordered replacement parts',
        description: 'Ordered new evaporator coil and refrigerant',
        actionType: 'Part Added',
        performedBy: users[2]._id,
        timeSpent: 15
      },
      {
        maintenanceRequest: requests[4]._id,
        equipment: equipment[4]._id,
        action: 'Brake inspection completed successfully',
        description: 'All brake components inspected and brake pads replaced',
        actionType: 'Work Completed',
        performedBy: users[2]._id,
        timeSpent: 150
      },
      {
        maintenanceRequest: requests[4]._id,
        equipment: equipment[4]._id,
        action: 'Status changed from In Progress to Completed',
        actionType: 'Status Change',
        performedBy: users[2]._id,
        previousValue: 'In Progress',
        newValue: 'Completed',
        isSystemGenerated: true
      }
    ]);
    console.log('Created maintenance logs');

    console.log('\n✅ Database seeded successfully!');
    console.log('\n📊 Summary:');
    console.log(`- ${departments.length} Departments created`);
    console.log(`- ${users.length} Users created`);
    console.log(`- ${teams.length} Maintenance Teams created`);
    console.log(`- ${equipment.length} Equipment items created`);
    console.log(`- ${requests.length} Maintenance Requests created`);
    console.log(`- ${logs.length} Maintenance Logs created`);

    console.log('\n🔐 Login credentials:');
    console.log('Admin: admin@maintenix.com / admin123');
    console.log('Manager: manager@maintenix.com / manager123');
    console.log('Technician: technician@maintenix.com / tech123');
    console.log('Employee: employee@maintenix.com / emp123');
    console.log('Tech Lead: techLead@maintenix.com / lead123');

    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
};

seedDatabase();