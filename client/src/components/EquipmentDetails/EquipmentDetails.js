import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { equipmentAPI, serviceHistoryAPI } from '../../services/api';
import EquipmentOverview from './EquipmentOverview';
import ServiceHistoryTable from './ServiceHistoryTable';
import Button from '../common/Button';
import './EquipmentDetails.css';

// Mock data
const mockEquipmentData = {
  'EQ-OFF-001': {
    id: 'EQ-OFF-001',
    name: 'Office Printer',
    uniqueCode: 'PR-01',
    department: 'Office',
    location: 'Admin Office',
    purchasedOn: '2022-03-15',
    healthScore: 75,
    status: 'Active'
  },
  'EQ-PROD-001': {
    id: 'EQ-PROD-001',
    name: 'CNC Machine',
    uniqueCode: 'CNC-01',
    department: 'Production Unit',
    location: 'Production Floor A',
    purchasedOn: '2019-09-12',
    healthScore: 85,
    status: 'Active'
  }
};

const mockServiceHistoryData = {
  'EQ-OFF-001': [
    {
      id: 'SH-005',
      equipmentId: 'EQ-OFF-001',
      serviceDate: '2023-03-10',
      type: 'Corrective',
      issueActivity: 'Paper jam issue',
      technician: 'Pooja Shah',
      duration: '1 hr',
      status: 'Completed'
    },
    {
      id: 'SH-006',
      equipmentId: 'EQ-OFF-001',
      serviceDate: '2023-09-21',
      type: 'Preventive',
      issueActivity: 'Roller cleaning & toner check',
      technician: 'Pooja Shah',
      duration: '1 hr',
      status: 'Completed'
    },
    {
      id: 'SH-007',
      equipmentId: 'EQ-OFF-001',
      serviceDate: '2024-01-05',
      type: 'Corrective',
      issueActivity: 'Network connectivity issue',
      technician: 'Pooja Shah',
      duration: '2 hrs',
      status: 'Completed'
    }
  ],
  'EQ-PROD-001': [
    {
      id: 'SH-001',
      equipmentId: 'EQ-PROD-001',
      serviceDate: '2023-01-15',
      type: 'Preventive',
      issueActivity: 'Monthly lubrication & calibration',
      technician: 'Suresh Mehta',
      duration: '2 hrs',
      status: 'Completed'
    },
    {
      id: 'SH-002',
      equipmentId: 'EQ-PROD-001',
      serviceDate: '2023-06-02',
      type: 'Corrective',
      issueActivity: 'Spindle vibration issue',
      technician: 'Suresh Mehta',
      duration: '5 hrs',
      status: 'Completed'
    },
    {
      id: 'SH-003',
      equipmentId: 'EQ-PROD-001',
      serviceDate: '2023-11-18',
      type: 'Corrective',
      issueActivity: 'Oil leakage detected',
      technician: 'Rakesh Kumar',
      duration: '4 hrs',
      status: 'Completed'
    },
    {
      id: 'SH-004',
      equipmentId: 'EQ-PROD-001',
      serviceDate: '2024-02-12',
      type: 'Preventive',
      issueActivity: 'Sensor alignment check',
      technician: 'Suresh Mehta',
      duration: '2 hrs',
      status: 'Completed'
    }
  ]
};

const EquipmentDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [equipment, setEquipment] = useState(null);
  const [serviceHistory, setServiceHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchEquipmentDetails();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const fetchEquipmentDetails = async () => {
    try {
      setLoading(true);
      
      // Fetch equipment details
      const equipmentResponse = await equipmentAPI.getById(id);
      setEquipment(equipmentResponse.data);
      
      // Fetch service history
      const serviceResponse = await serviceHistoryAPI.getByEquipmentId(id);
      setServiceHistory(serviceResponse.data);
      
      setError(null);
    } catch (err) {
      console.log('Backend not available, using mock data');
      // Use mock data
      const mockEquipment = mockEquipmentData[id];
      const mockHistory = mockServiceHistoryData[id] || [];
      
      if (mockEquipment) {
        setEquipment(mockEquipment);
        setServiceHistory(mockHistory);
        setError(null);
      } else {
        setError('Equipment not found. The equipment may have been removed.');
      }
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="equipment-details">
        <div className="loading-spinner">Loading equipment details...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="equipment-details">
        <div className="error-message">{error}</div>
        <Button onClick={() => navigate('/')}>Back to List</Button>
      </div>
    );
  }

  if (!equipment) {
    return null;
  }

  return (
    <div className="equipment-details">
      <div className="equipment-details-header">
        <Button variant="secondary" onClick={() => navigate('/')}>
          ← Back to List
        </Button>
      </div>

      <EquipmentOverview equipment={equipment} />

      <div className="service-history-section">
        <h3 className="section-title">Service History</h3>
        <ServiceHistoryTable serviceHistory={serviceHistory} />
      </div>
    </div>
  );
};

export default EquipmentDetails;
