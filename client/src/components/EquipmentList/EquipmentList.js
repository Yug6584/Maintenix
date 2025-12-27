import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { equipmentAPI } from '../../services/api';
import EquipmentTable from './EquipmentTable';
import Button from '../common/Button';
import Notification from '../common/Notification';
import './EquipmentList.css';

// Mock data for when backend is not available
const mockEquipment = [
  {
    id: 'EQ-OFF-001',
    name: 'Office Printer',
    uniqueCode: 'PR-01',
    department: 'Office',
    location: 'Admin Office',
    purchasedOn: '2022-03-15',
    healthScore: 75,
    status: 'Active'
  },
  {
    id: 'EQ-OFF-002',
    name: 'Office Printer',
    uniqueCode: 'PR-02',
    department: 'Office',
    location: 'HR Office',
    purchasedOn: '2023-01-10',
    healthScore: 85,
    status: 'Active'
  },
  {
    id: 'EQ-OFF-003',
    name: 'Desktop Computer',
    uniqueCode: 'PC-01',
    department: 'Office',
    location: 'Accounts',
    purchasedOn: '2021-08-20',
    healthScore: 70,
    status: 'Active'
  },
  {
    id: 'EQ-OFF-004',
    name: 'Desktop Computer',
    uniqueCode: 'PC-02',
    department: 'Office',
    location: 'Reception',
    purchasedOn: '2021-08-20',
    healthScore: 68,
    status: 'Active'
  },
  {
    id: 'EQ-OFF-005',
    name: 'Laptop',
    uniqueCode: 'LAP-01',
    department: 'Office',
    location: 'IT Manager',
    purchasedOn: '2024-02-05',
    healthScore: 95,
    status: 'Active'
  },
  {
    id: 'EQ-OFF-006',
    name: 'Network Router',
    uniqueCode: 'RT-01',
    department: 'Office',
    location: 'Server Room',
    purchasedOn: '2022-06-11',
    healthScore: 80,
    status: 'Active'
  },
  {
    id: 'EQ-OFF-007',
    name: 'Air Conditioner',
    uniqueCode: 'AC-01',
    department: 'Office',
    location: 'Conference Room',
    purchasedOn: '2020-05-01',
    healthScore: 60,
    status: 'Under Maintenance'
  },
  {
    id: 'EQ-PROD-001',
    name: 'CNC Machine',
    uniqueCode: 'CNC-01',
    department: 'Production Unit',
    location: 'Production Floor A',
    purchasedOn: '2019-09-12',
    healthScore: 85,
    status: 'Active'
  },
  {
    id: 'EQ-PROD-002',
    name: 'CNC Machine',
    uniqueCode: 'CNC-02',
    department: 'Production Unit',
    location: 'Production Floor B',
    purchasedOn: '2020-11-18',
    healthScore: 88,
    status: 'Active'
  },
  {
    id: 'EQ-PROD-003',
    name: 'Conveyor Belt',
    uniqueCode: 'CON-01',
    department: 'Production Unit',
    location: 'Assembly Line',
    purchasedOn: '2018-07-22',
    healthScore: 72,
    status: 'Active'
  },
  {
    id: 'EQ-PROD-004',
    name: 'Hydraulic Press',
    uniqueCode: 'HP-01',
    department: 'Production Unit',
    location: 'Press Section',
    purchasedOn: '2017-04-09',
    healthScore: 65,
    status: 'Active'
  },
  {
    id: 'EQ-PROD-005',
    name: 'Air Compressor',
    uniqueCode: 'ACMP-01',
    department: 'Production Unit',
    location: 'Utility Room',
    purchasedOn: '2021-01-14',
    healthScore: 78,
    status: 'Active'
  },
  {
    id: 'EQ-PROD-006',
    name: 'Electric Motor',
    uniqueCode: 'EM-01',
    department: 'Production Unit',
    location: 'Packaging Unit',
    purchasedOn: '2022-10-30',
    healthScore: 90,
    status: 'Active'
  },
  {
    id: 'EQ-PROD-007',
    name: 'Electrical Control Panel',
    uniqueCode: 'ECP-01',
    department: 'Production Unit',
    location: 'Control Room',
    purchasedOn: '2019-12-05',
    healthScore: 82,
    status: 'Active'
  }
];

const EquipmentList = () => {
  const navigate = useNavigate();
  const [equipment, setEquipment] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [notification, setNotification] = useState(null);
  const [departmentFilter, setDepartmentFilter] = useState('all');

  useEffect(() => {
    fetchEquipment();
  }, []);

  // Auto-refresh when component becomes visible (e.g., after adding equipment)
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (!document.hidden) {
        fetchEquipment();
      }
    };

    const handleFocus = () => {
      fetchEquipment();
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('focus', handleFocus);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('focus', handleFocus);
    };
  }, []);

  const fetchEquipment = async () => {
    try {
      setLoading(true);
      const response = await equipmentAPI.getAll();
      setEquipment(response.data);
    } catch (err) {
      console.log('Backend not available, using mock data');
      
      // Load from localStorage if available
      const storedEquipment = localStorage.getItem('mockEquipment');
      if (storedEquipment) {
        const parsedEquipment = JSON.parse(storedEquipment);
        setEquipment([...mockEquipment, ...parsedEquipment]);
      } else {
        setEquipment(mockEquipment);
      }
    } finally {
      setLoading(false);
    }
  };

  // Filter equipment based on search query and department
  const filteredEquipment = equipment.filter(item => {
    // If no search query, just filter by department
    if (!searchQuery.trim()) {
      const matchesDepartment = departmentFilter === 'all' || item.department === departmentFilter;
      return matchesDepartment;
    }
    
    // Search only matches if the query appears at the start of the name or at the start of any word
    const searchLower = searchQuery.toLowerCase().trim();
    const nameLower = item.name.toLowerCase();
    
    // Check if name starts with search query OR if any word in the name starts with search query
    const matchesSearch = nameLower.startsWith(searchLower) || 
                         nameLower.split(' ').some(word => word.startsWith(searchLower));
    
    const matchesDepartment = departmentFilter === 'all' || item.department === departmentFilter;
    return matchesSearch && matchesDepartment;
  });

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this equipment? This action cannot be undone.')) {
      return;
    }

    try {
      // Try to delete via API
      await equipmentAPI.delete(id);
      
      // Remove from state
      setEquipment(prev => prev.filter(item => item.id !== id));
      
      setNotification({
        message: 'Equipment deleted successfully!',
        type: 'success'
      });
    } catch (err) {
      console.log('Backend not available, deleting from local storage');
      
      // Delete from localStorage for mock data
      const storedEquipment = localStorage.getItem('mockEquipment');
      if (storedEquipment) {
        const parsedEquipment = JSON.parse(storedEquipment);
        const updatedEquipment = parsedEquipment.filter(item => item.id !== id);
        localStorage.setItem('mockEquipment', JSON.stringify(updatedEquipment));
      }
      
      // Remove from state
      setEquipment(prev => prev.filter(item => item.id !== id));
      
      setNotification({
        message: 'Equipment deleted successfully! (Using demo mode)',
        type: 'success'
      });
    }
  };

  if (loading) {
    return (
      <div className="equipment-list">
        <div className="loading-spinner">Loading equipment...</div>
      </div>
    );
  }

  return (
    <div className="equipment-list">
      {notification && (
        <Notification
          message={notification.message}
          type={notification.type}
          onClose={() => setNotification(null)}
        />
      )}
      
      <div className="equipment-list-header">
        <div>
          <h2>Equipment Inventory</h2>
        </div>
        <div className="header-actions">
          <Button variant="secondary" onClick={() => navigate('/work-history')}>
            📋 Work History
          </Button>
          <Button onClick={() => navigate('/add')}>
            ➕ Add Equipment
          </Button>
        </div>
      </div>

      <div className="search-bar">
        <input
          type="text"
          placeholder="🔍 Search equipment by name..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="search-input"
        />
        {searchQuery && (
          <button 
            className="clear-search"
            onClick={() => setSearchQuery('')}
            aria-label="Clear search"
          >
            ✕
          </button>
        )}
      </div>

      <div className="filter-buttons">
        <button
          className={`filter-btn ${departmentFilter === 'all' ? 'active' : ''}`}
          onClick={() => setDepartmentFilter('all')}
        >
          All Equipment ({equipment.length})
        </button>
        <button
          className={`filter-btn ${departmentFilter === 'Office' ? 'active' : ''}`}
          onClick={() => setDepartmentFilter('Office')}
        >
          Office ({equipment.filter(e => e.department === 'Office').length})
        </button>
        <button
          className={`filter-btn ${departmentFilter === 'Production Unit' ? 'active' : ''}`}
          onClick={() => setDepartmentFilter('Production Unit')}
        >
          Production Unit ({equipment.filter(e => e.department === 'Production Unit').length})
        </button>
      </div>

      {filteredEquipment.length === 0 ? (
        <div className="empty-state">
          <p>
            {searchQuery && departmentFilter !== 'all'
              ? `No equipment found matching "${searchQuery}" in ${departmentFilter}`
              : searchQuery 
              ? `No equipment found matching "${searchQuery}"`
              : departmentFilter !== 'all'
              ? `No equipment found in ${departmentFilter}`
              : 'No equipment found.'}
          </p>
        </div>
      ) : (
        <EquipmentTable equipment={filteredEquipment} onDelete={handleDelete} />
      )}
    </div>
  );
};

export default EquipmentList;
