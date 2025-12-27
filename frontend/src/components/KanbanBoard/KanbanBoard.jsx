import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import Cookies from 'js-cookie';
import MainLayout from '../Layout/MainLayout';
import RequestCard from './RequestCard';
import AssignTechnicianModal from './AssignTechnicianModal';
import WorklogModal from './WorklogModal';
import '../../styles/KanbanBoard.css';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const KanbanBoard = () => {
  const [requests, setRequests] = useState([]);
  const [filteredRequests, setFilteredRequests] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filters, setFilters] = useState({
    priority: 'All',
    team: 'All',
    assignedTo: 'All'
  });
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [showWorklogModal, setShowWorklogModal] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [currentUser, setCurrentUser] = useState(null);
  const [teams, setTeams] = useState([]);
  const [technicians, setTechnicians] = useState([]);

  const navigate = useNavigate();

  // Kanban columns configuration
  const columns = [
    { id: 'New', title: 'New', color: '#6b7280', bgColor: '#f9fafb' },
    { id: 'In Progress', title: 'In Progress', color: '#f59e0b', bgColor: '#fef3c7' },
    { id: 'Repaired', title: 'Repaired', color: '#10b981', bgColor: '#d1fae5' },
    { id: 'Scrap', title: 'Scrap', color: '#ef4444', bgColor: '#fee2e2' }
  ];

  useEffect(() => {
    const user = Cookies.get('maintenix_user');
    if (user) {
      setCurrentUser(JSON.parse(user));
    }
    
    fetchRequests();
    fetchTeams();
    fetchTechnicians();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [requests, filters]);

  const fetchRequests = async () => {
    try {
      setIsLoading(true);
      const token = Cookies.get('maintenix_token');
      
      if (!token) {
        console.error('No authentication token found');
        toast.error('Authentication required. Please login again.');
        navigate('/login');
        return;
      }
      
      console.log('Fetching maintenance requests...');
      
      const response = await fetch(`${API_BASE_URL}/maintenance/kanban-requests`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      console.log('Kanban API response status:', response.status);
      
      if (response.ok) {
        const data = await response.json();
        console.log('Kanban API data received:', data.data?.length, 'requests');
        setRequests(data.data || []);
        
        if (data.data?.length === 0) {
          toast.info('No maintenance requests found');
        }
      } else if (response.status === 401) {
        console.error('Authentication failed');
        toast.error('Session expired. Please login again.');
        Cookies.remove('maintenix_token');
        Cookies.remove('maintenix_user');
        navigate('/login');
      } else {
        const errorText = await response.text();
        console.error('API Error:', response.status, errorText);
        toast.error(`Failed to fetch maintenance requests (${response.status})`);
      }
    } catch (error) {
      console.error('Fetch requests error:', error);
      toast.error('Network error. Please check your connection.');
    } finally {
      setIsLoading(false);
    }
  };

  const fetchTeams = async () => {
    try {
      const token = Cookies.get('maintenix_token');
      const response = await fetch(`${API_BASE_URL}/maintenance/teams`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        setTeams(data.data || []);
      }
    } catch (error) {
      console.error('Fetch teams error:', error);
    }
  };

  const fetchTechnicians = async () => {
    try {
      const token = Cookies.get('maintenix_token');
      const response = await fetch(`${API_BASE_URL}/users?role=Technician`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        setTechnicians(data || []);
      }
    } catch (error) {
      console.error('Fetch technicians error:', error);
    }
  };

  const applyFilters = () => {
    let filtered = [...requests];

    // Priority filter
    if (filters.priority !== 'All') {
      filtered = filtered.filter(req => req.priority === filters.priority);
    }

    // Team filter
    if (filters.team !== 'All') {
      filtered = filtered.filter(req => req.assignedTeamId === filters.team);
    }

    // Assigned to filter
    if (filters.assignedTo !== 'All') {
      filtered = filtered.filter(req => req.assignedTechnicianId === filters.assignedTo);
    }

    setFilteredRequests(filtered);
  };

  const handleStatusChange = async (requestId, newStatus, completionNotes = '') => {
    try {
      const token = Cookies.get('maintenix_token');
      const response = await fetch(`${API_BASE_URL}/maintenance/requests/${requestId}/status`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ 
          status: newStatus,
          completionNotes: completionNotes
        })
      });

      if (response.ok) {
        const data = await response.json();
        
        // Update local state
        setRequests(prev => prev.map(req => 
          req._id === requestId ? { ...req, status: newStatus, completedAt: data.data.completedAt } : req
        ));
        
        toast.success(`Request moved to ${newStatus}`);
      } else {
        const error = await response.json();
        toast.error(error.message || 'Failed to update request status');
      }
    } catch (error) {
      console.error('Status change error:', error);
      toast.error('Error updating request status');
    }
  };

  const handleAssignTechnician = (request) => {
    setSelectedRequest(request);
    setShowAssignModal(true);
  };

  const handleViewWorklog = (request) => {
    setSelectedRequest(request);
    setShowWorklogModal(true);
  };

  const handleSelfAssign = async (requestId) => {
    try {
      const token = Cookies.get('maintenix_token');
      const response = await fetch(`${API_BASE_URL}/maintenance/requests/${requestId}/assign`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ 
          technicianId: currentUser.id,
          selfAssigned: true
        })
      });

      if (response.ok) {
        // Update local state
        setRequests(prev => prev.map(req => 
          req._id === requestId ? { ...req, assignedTechnicianId: currentUser.id } : req
        ));
        
        toast.success('Request self-assigned successfully');
      } else {
        const error = await response.json();
        toast.error(error.message || 'Failed to self-assign request');
      }
    } catch (error) {
      console.error('Self-assign error:', error);
      toast.error('Error self-assigning request');
    }
  };

  const canMoveToStatus = (request, targetStatus) => {
    const userRole = currentUser?.role;
    const isAssignedTechnician = request.assignedTechnicianId === currentUser?.id;

    switch (targetStatus) {
      case 'In Progress':
        return userRole === 'Technician' && isAssignedTechnician;
      case 'Repaired':
        return userRole === 'Technician' && isAssignedTechnician;
      case 'Scrap':
        return userRole === 'Admin' || userRole === 'Manager';
      default:
        return false;
    }
  };

  const canAssignTechnician = () => {
    return currentUser?.role === 'Admin' || currentUser?.role === 'Manager';
  };

  const getRequestsByStatus = (status) => {
    return filteredRequests.filter(req => req.status === status);
  };

  const getPriorityColor = (priority) => {
    const colors = {
      'Low': '#6b7280',
      'Medium': '#f59e0b',
      'High': '#ef4444',
      'Critical': '#dc2626'
    };
    return colors[priority] || '#6b7280';
  };

  if (isLoading) {
    return (
      <MainLayout>
        <div className="loading-container">
          <div className="loading-spinner">
            <i className="fas fa-spinner fa-spin"></i>
            <span>Loading maintenance requests...</span>
          </div>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div className="kanban-container">
        <div className="kanban-header">
          <div className="header-content">
            <h1 className="page-title">Maintenance Board</h1>
            <p className="page-subtitle">Track and manage all maintenance requests</p>
          </div>
          
          <div className="kanban-stats">
            <div className="stat-item">
              <span className="stat-value">{requests.length}</span>
              <span className="stat-label">Total Requests</span>
            </div>
            <div className="stat-item">
              <span className="stat-value">{getRequestsByStatus('New').length}</span>
              <span className="stat-label">New</span>
            </div>
            <div className="stat-item">
              <span className="stat-value">{getRequestsByStatus('In Progress').length}</span>
              <span className="stat-label">In Progress</span>
            </div>
            <div className="stat-item">
              <span className="stat-value">{getRequestsByStatus('Repaired').length}</span>
              <span className="stat-label">Completed</span>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="kanban-filters">
          <div className="filter-group">
            <label>Priority:</label>
            <select 
              value={filters.priority} 
              onChange={(e) => setFilters({...filters, priority: e.target.value})}
            >
              <option value="All">All Priorities</option>
              <option value="Low">Low</option>
              <option value="Medium">Medium</option>
              <option value="High">High</option>
              <option value="Critical">Critical</option>
            </select>
          </div>
          
          <div className="filter-group">
            <label>Team:</label>
            <select 
              value={filters.team} 
              onChange={(e) => setFilters({...filters, team: e.target.value})}
            >
              <option value="All">All Teams</option>
              <option value="T01">Mechanical (T01)</option>
              <option value="T02">Electrical (T02)</option>
              <option value="T03">IT Support (T03)</option>
            </select>
          </div>

          <button 
            className="btn btn-primary"
            onClick={() => navigate('/maintenance/request/new')}
          >
            <i className="fas fa-plus"></i>
            New Request
          </button>
        </div>

        {/* Kanban Board */}
        <div className="kanban-board">
          {columns.map(column => (
            <div key={column.id} className="kanban-column">
              <div 
                className="column-header"
                style={{ backgroundColor: column.bgColor, borderColor: column.color }}
              >
                <div className="column-title">
                  <span style={{ color: column.color }}>{column.title}</span>
                  <span className="column-count">
                    {getRequestsByStatus(column.id).length}
                  </span>
                </div>
              </div>
              
              <div className="column-content">
                {getRequestsByStatus(column.id).map(request => (
                  <RequestCard
                    key={request._id}
                    request={request}
                    currentUser={currentUser}
                    onStatusChange={handleStatusChange}
                    onAssignTechnician={handleAssignTechnician}
                    onViewWorklog={handleViewWorklog}
                    onSelfAssign={handleSelfAssign}
                    canMoveToStatus={canMoveToStatus}
                    canAssignTechnician={canAssignTechnician}
                    getPriorityColor={getPriorityColor}
                  />
                ))}
                
                {getRequestsByStatus(column.id).length === 0 && (
                  <div className="empty-column">
                    <i className="fas fa-inbox"></i>
                    <span>No requests</span>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Assign Technician Modal */}
        {showAssignModal && (
          <AssignTechnicianModal
            request={selectedRequest}
            teams={teams}
            technicians={technicians}
            onClose={() => setShowAssignModal(false)}
            onAssign={(requestId, technicianId) => {
              // Update local state
              setRequests(prev => prev.map(req => 
                req._id === requestId ? { ...req, assignedTechnicianId: technicianId } : req
              ));
              setShowAssignModal(false);
            }}
          />
        )}

        {/* Worklog Modal */}
        {showWorklogModal && (
          <WorklogModal
            request={selectedRequest}
            onClose={() => setShowWorklogModal(false)}
            onUpdate={fetchRequests}
          />
        )}
      </div>
    </MainLayout>
  );
};

export default KanbanBoard;