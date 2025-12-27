// Equipment and Issue Data Service
class EquipmentService {
  
  // Equipment master data
  static getEquipmentData() {
    return [
      // Production Equipment
      {
        equipmentId: 'EQ-PROD-001',
        name: 'CNC Machine',
        uniqueCode: 'CNC-01',
        purchasedOn: '2019-09-12',
        location: 'Production Floor A',
        category: 'Production',
        assignedTeamId: 'T01'
      },
      {
        equipmentId: 'EQ-PROD-002',
        name: 'CNC Machine',
        uniqueCode: 'CNC-02',
        purchasedOn: '2020-11-18',
        location: 'Production Floor B',
        category: 'Production',
        assignedTeamId: 'T01'
      },
      {
        equipmentId: 'EQ-PROD-003',
        name: 'Conveyor Belt',
        uniqueCode: 'CON-01',
        purchasedOn: '2018-07-22',
        location: 'Assembly Line',
        category: 'Production',
        assignedTeamId: 'T01'
      },
      {
        equipmentId: 'EQ-PROD-004',
        name: 'Hydraulic Press',
        uniqueCode: 'HP-01',
        purchasedOn: '2017-04-09',
        location: 'Press Section',
        category: 'Production',
        assignedTeamId: 'T01'
      },
      {
        equipmentId: 'EQ-PROD-005',
        name: 'Air Compressor',
        uniqueCode: 'ACMP-01',
        purchasedOn: '2021-01-14',
        location: 'Utility Room',
        category: 'Production',
        assignedTeamId: 'T01'
      },
      {
        equipmentId: 'EQ-PROD-006',
        name: 'Electric Motor',
        uniqueCode: 'EM-01',
        purchasedOn: '2022-10-30',
        location: 'Packaging Unit',
        category: 'Production',
        assignedTeamId: 'T02'
      },
      {
        equipmentId: 'EQ-PROD-007',
        name: 'Electrical Control Panel',
        uniqueCode: 'ECP-01',
        purchasedOn: '2019-12-05',
        location: 'Control Room',
        category: 'Production',
        assignedTeamId: 'T02'
      },
      
      // Office Equipment
      {
        equipmentId: 'EQ-OFF-001',
        name: 'Office Printer',
        uniqueCode: 'PR-01',
        purchasedOn: '2022-03-15',
        location: 'Admin Office',
        category: 'Office',
        assignedTeamId: 'T03'
      },
      {
        equipmentId: 'EQ-OFF-002',
        name: 'Office Printer',
        uniqueCode: 'PR-02',
        purchasedOn: '2023-01-10',
        location: 'HR Office',
        category: 'Office',
        assignedTeamId: 'T03'
      },
      {
        equipmentId: 'EQ-OFF-003',
        name: 'Desktop Computer',
        uniqueCode: 'PC-01',
        purchasedOn: '2021-08-20',
        location: 'Accounts',
        category: 'Office',
        assignedTeamId: 'T03'
      },
      {
        equipmentId: 'EQ-OFF-004',
        name: 'Desktop Computer',
        uniqueCode: 'PC-02',
        purchasedOn: '2021-08-20',
        location: 'Reception',
        category: 'Office',
        assignedTeamId: 'T03'
      },
      {
        equipmentId: 'EQ-OFF-005',
        name: 'Laptop',
        uniqueCode: 'LAP-01',
        purchasedOn: '2024-02-05',
        location: 'IT Manager',
        category: 'Office',
        assignedTeamId: 'T03'
      },
      {
        equipmentId: 'EQ-OFF-006',
        name: 'Network Router',
        uniqueCode: 'RT-01',
        purchasedOn: '2022-06-11',
        location: 'Server Room',
        category: 'Office',
        assignedTeamId: 'T03'
      },
      {
        equipmentId: 'EQ-OFF-007',
        name: 'Air Conditioner',
        uniqueCode: 'AC-01',
        purchasedOn: '2020-05-01',
        location: 'Conference Room',
        category: 'Office',
        assignedTeamId: 'T02'
      }
    ];
  }

  // Equipment issues/errors data
  static getEquipmentIssues() {
    return {
      'CNC Machine': [
        'Spindle vibration',
        'Tool alignment error',
        'Oil leakage',
        'Overheating'
      ],
      'Conveyor Belt': [
        'Belt misalignment',
        'Roller jam',
        'Motor overheating',
        'Belt slippage'
      ],
      'Hydraulic Press': [
        'Hydraulic oil leakage',
        'Pressure drop',
        'Cylinder seal failure',
        'Frame crack (critical)'
      ],
      'Air Compressor': [
        'Air pressure fluctuation',
        'Oil contamination',
        'Excessive noise',
        'Overheating'
      ],
      'Electric Motor': [
        'Bearing failure',
        'Shaft misalignment',
        'Overheating',
        'Voltage imbalance'
      ],
      'Electrical Control Panel': [
        'Circuit breaker tripping',
        'Loose wiring',
        'Component overheating',
        'Short circuit'
      ],
      'Industrial Fan': [
        'Excessive vibration',
        'Bearing wear',
        'Motor overheating',
        'Reduced airflow'
      ],
      'Office Printer': [
        'Paper jam',
        'Toner empty',
        'Network connectivity issue',
        'Poor print quality'
      ],
      'Desktop Computer': [
        'Slow performance',
        'Hard disk failure',
        'Power supply issue',
        'OS crash'
      ],
      'Laptop': [
        'Battery degradation',
        'Overheating',
        'Keyboard malfunction',
        'Charging port issue'
      ],
      'Network Router': [
        'Network downtime',
        'Port failure',
        'Firmware error',
        'Overheating'
      ],
      'Air Conditioner': [
        'Low cooling efficiency',
        'Gas leakage',
        'Compressor failure',
        'Water leakage'
      ],
      'CCTV Camera': [
        'No video feed',
        'Camera offline',
        'Night vision failure',
        'Storage issue'
      ]
    };
  }

  // Maintenance teams data
  static getMaintenanceTeams() {
    return [
      {
        teamId: 'T01',
        teamName: 'Mechanical Maintenance Team',
        specialization: 'Mechanical Systems',
        handles: ['CNC Machine', 'Conveyor Belt', 'Air Compressor', 'Hydraulic Press', 'Industrial Fan']
      },
      {
        teamId: 'T02',
        teamName: 'Electrical Maintenance Team',
        specialization: 'Electrical Systems',
        handles: ['Electric Motor', 'Electrical Control Panel', 'Air Conditioner']
      },
      {
        teamId: 'T03',
        teamName: 'IT Support Team',
        specialization: 'IT Equipment',
        handles: ['Office Printer', 'Desktop Computer', 'Laptop', 'Network Router', 'CCTV Camera']
      }
    ];
  }

  // Mock ML Assignment Logic
  static assignTechnician(equipmentName, selectedIssue, teamId) {
    // Mock technicians for each team
    const mockTechnicians = {
      'T01': [
        { id: 'tech-001', name: 'John Smith', specialization: 'CNC & Hydraulics', experience: 5 },
        { id: 'tech-002', name: 'Mike Johnson', specialization: 'Conveyors & Compressors', experience: 3 },
        { id: 'tech-003', name: 'David Wilson', specialization: 'General Mechanical', experience: 7 }
      ],
      'T02': [
        { id: 'tech-004', name: 'Sarah Davis', specialization: 'Motors & Controls', experience: 4 },
        { id: 'tech-005', name: 'Robert Brown', specialization: 'HVAC & Electrical', experience: 6 },
        { id: 'tech-006', name: 'Lisa Garcia', specialization: 'Power Systems', experience: 8 }
      ],
      'T03': [
        { id: 'tech-007', name: 'Alex Chen', specialization: 'Network & Servers', experience: 5 },
        { id: 'tech-008', name: 'Emma Taylor', specialization: 'Desktop Support', experience: 3 },
        { id: 'tech-009', name: 'James Wilson', specialization: 'Hardware & Printers', experience: 4 }
      ]
    };

    const teamTechnicians = mockTechnicians[teamId] || [];
    
    // Simple assignment logic based on equipment type and issue
    let selectedTechnician = teamTechnicians[0]; // Default

    // Equipment-specific assignment logic
    if (equipmentName.includes('CNC') && teamId === 'T01') {
      selectedTechnician = teamTechnicians.find(t => t.specialization.includes('CNC')) || teamTechnicians[0];
    } else if (equipmentName.includes('Motor') && teamId === 'T02') {
      selectedTechnician = teamTechnicians.find(t => t.specialization.includes('Motors')) || teamTechnicians[0];
    } else if (equipmentName.includes('Computer') && teamId === 'T03') {
      selectedTechnician = teamTechnicians.find(t => t.specialization.includes('Desktop')) || teamTechnicians[0];
    } else if (equipmentName.includes('Network') && teamId === 'T03') {
      selectedTechnician = teamTechnicians.find(t => t.specialization.includes('Network')) || teamTechnicians[0];
    }

    // Issue-specific assignment (critical issues go to most experienced)
    if (selectedIssue.includes('critical') || selectedIssue.includes('failure')) {
      selectedTechnician = teamTechnicians.reduce((prev, current) => 
        (prev.experience > current.experience) ? prev : current
      );
    }

    return selectedTechnician;
  }

  // Get team by equipment name
  static getTeamByEquipment(equipmentName) {
    const teams = this.getMaintenanceTeams();
    return teams.find(team => 
      team.handles.some(equipment => 
        equipmentName.toLowerCase().includes(equipment.toLowerCase())
      )
    );
  }
}

module.exports = EquipmentService;