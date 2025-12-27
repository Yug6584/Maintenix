import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { serviceHistoryAPI } from '../../services/api';
import Button from '../common/Button';
import './WorkHistory.css';

// Mock service history data
const mockServiceHistory = [
  {
    id: 'SH-001',
    equipmentId: 'EQ-PROD-001',
    equipmentName: 'CNC Machine (CNC-01)',
    serviceDate: '2024-02-12',
    type: 'Preventive',
    issueActivity: 'Sensor alignment check',
    technician: 'Suresh Mehta',
    duration: '2 hrs',
    status: 'Completed'
  },
  {
    id: 'SH-002',
    equipmentId: 'EQ-OFF-001',
    equipmentName: 'Office Printer (PR-01)',
    serviceDate: '2024-01-05',
    type: 'Corrective',
    issueActivity: 'Network connectivity issue',
    technician: 'Pooja Shah',
    duration: '2 hrs',
    status: 'Completed'
  },
  {
    id: 'SH-003',
    equipmentId: 'EQ-PROD-003',
    equipmentName: 'Conveyor Belt (CON-01)',
    serviceDate: '2024-01-22',
    type: 'Preventive',
    issueActivity: 'Roller lubrication',
    technician: 'Mechanical Team',
    duration: '2 hrs',
    status: 'Completed'
  },
  {
    id: 'SH-004',
    equipmentId: 'EQ-OFF-007',
    equipmentName: 'Air Conditioner (AC-01)',
    serviceDate: '2024-03-08',
    type: 'Corrective',
    issueActivity: 'Compressor failure',
    technician: 'Electrical Team',
    duration: '6 hrs',
    status: 'In Progress'
  },
  {
    id: 'SH-005',
    equipmentId: 'EQ-PROD-001',
    equipmentName: 'CNC Machine (CNC-01)',
    serviceDate: '2023-11-18',
    type: 'Corrective',
    issueActivity: 'Oil leakage detected',
    technician: 'Rakesh Kumar',
    duration: '4 hrs',
    status: 'Completed'
  },
  {
    id: 'SH-006',
    equipmentId: 'EQ-OFF-001',
    equipmentName: 'Office Printer (PR-01)',
    serviceDate: '2023-09-21',
    type: 'Preventive',
    issueActivity: 'Roller cleaning & toner check',
    technician: 'Pooja Shah',
    duration: '1 hr',
    status: 'Completed'
  },
  {
    id: 'SH-007',
    equipmentId: 'EQ-PROD-003',
    equipmentName: 'Conveyor Belt (CON-01)',
    serviceDate: '2023-08-19',
    type: 'Corrective',
    issueActivity: 'Belt misalignment',
    technician: 'Mechanical Team',
    duration: '4 hrs',
    status: 'Completed'
  },
  {
    id: 'SH-008',
    equipmentId: 'EQ-PROD-001',
    equipmentName: 'CNC Machine (CNC-01)',
    serviceDate: '2023-06-02',
    type: 'Corrective',
    issueActivity: 'Spindle vibration issue',
    technician: 'Suresh Mehta',
    duration: '5 hrs',
    status: 'Completed'
  },
  {
    id: 'SH-009',
    equipmentId: 'EQ-OFF-007',
    equipmentName: 'Air Conditioner (AC-01)',
    serviceDate: '2023-04-11',
    type: 'Corrective',
    issueActivity: 'Cooling efficiency low',
    technician: 'Electrical Team',
    duration: '3 hrs',
    status: 'Completed'
  },
  {
    id: 'SH-010',
    equipmentId: 'EQ-OFF-001',
    equipmentName: 'Office Printer (PR-01)',
    serviceDate: '2023-03-10',
    type: 'Corrective',
    issueActivity: 'Paper jam issue',
    technician: 'Pooja Shah',
    duration: '1 hr',
    status: 'Completed'
  }
];

const WorkHistory = () => {
  const navigate = useNavigate();
  const [serviceHistory, setServiceHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterType, setFilterType] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');

  useEffect(() => {
    fetchServiceHistory();
  }, []);

  const fetchServiceHistory = async () => {
    try {
      setLoading(true);
      const response = await serviceHistoryAPI.getAll();
      setServiceHistory(response.data);
    } catch (err) {
      console.log('Backend not available, using mock data');
      setServiceHistory(mockServiceHistory);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric' 
    });
  };

  const filteredHistory = serviceHistory.filter(record => {
    const typeMatch = filterType === 'all' || record.type === filterType;
    const statusMatch = filterStatus === 'all' || record.status === filterStatus;
    return typeMatch && statusMatch;
  });

  if (loading) {
    return (
      <div className="work-history">
        <div className="loading-spinner">Loading work history...</div>
      </div>
    );
  }

  return (
    <div className="work-history">
      <div className="work-history-header">
        <div>
          <h2>Work History</h2>
          <p className="subtitle">Complete maintenance and service records</p>
        </div>
        <Button variant="secondary" onClick={() => navigate('/')}>
          ← Back to Equipment
        </Button>
      </div>

      <div className="filters">
        <div className="filter-group">
          <label>Service Type:</label>
          <select value={filterType} onChange={(e) => setFilterType(e.target.value)}>
            <option value="all">All Types</option>
            <option value="Preventive">Preventive</option>
            <option value="Corrective">Corrective</option>
          </select>
        </div>
        <div className="filter-group">
          <label>Status:</label>
          <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
            <option value="all">All Status</option>
            <option value="Completed">Completed</option>
            <option value="In Progress">In Progress</option>
            <option value="Pending">Pending</option>
          </select>
        </div>
      </div>

      <div className="work-history-table-container">
        <table className="work-history-table">
          <thead>
            <tr>
              <th>Date</th>
              <th>Equipment</th>
              <th>Type</th>
              <th>Issue / Activity</th>
              <th>Technician</th>
              <th>Duration</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {filteredHistory.map((record) => (
              <tr key={record.id}>
                <td>{formatDate(record.serviceDate)}</td>
                <td>{record.equipmentName || record.equipmentId}</td>
                <td>
                  <span className={`service-type service-type-${record.type.toLowerCase()}`}>
                    {record.type}
                  </span>
                </td>
                <td>{record.issueActivity}</td>
                <td>{record.technician}</td>
                <td>{record.duration}</td>
                <td>
                  <span className={`service-status service-status-${record.status.toLowerCase().replace(' ', '-')}`}>
                    {record.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {filteredHistory.length === 0 && (
        <div className="empty-state">
          <p>No work history records found matching the selected filters.</p>
        </div>
      )}
    </div>
  );
};

export default WorkHistory;