import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import MainLayout from '../Layout/MainLayout';
import authService from '../../services/authService';
import '../../styles/AllRequests.css';

const AllRequests = () => {
  const [requests, setRequests] = useState([]);
  const [filteredRequests, setFilteredRequests] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filters, setFilters] = useState({
    status: '',
    priority: '',
    requestType: '',
    search: ''
  });
  const [pagination, setPagination] = useState({
    current: 1,
    pages: 1,
    total: 0
  });

  const navigate = useNavigate();
  const currentUser = authService.getCurrentUser();

  useEffect(() => {
    fetchRequests();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [requests, filters]);

  const fetchRequests = async () => {
    try {
      setIsLoading(true);
      const response = await fetch('http://localhost:5000/api/maintenance/requests', {
        headers: {
          'Authorization': `Bearer ${document.cookie.split('maintenix_token=')[1]?.split(';')[0]}`
        }
      });
      const result = await response.json();
      
      if (result.success) {
        setRequests(result.data.requests);
        setPagination(result.data.pagination);
      } else {
        toast.error('Failed to fetch maintenance requests');
      }
    } catch (error) {
      console.error('Fetch requests error:', error);
      toast.error('Error fetching maintenance requests');
    } finally {
      setIsLoading(false);
    }
  };

  const applyFilters = () => {
    let filtered = [...requests];

    // Apply status filter
    if (filters.status) {
      filtered = filtered.filter(req => req.status === filters.status);
    }

    // Apply priority filter
    if (filters.priority) {
      filtered = filtered.filter(req => req.priority === filters.priority);
    }

    // Apply request type filter
    if (filters.requestType) {
      filtered = filtered.filter(req => req.requestType === filters.requestType);
    }

    // Apply search filter
    if (filters.search) {
      const searchTerm = filters.search.toLowerCase();
      filtered = filtered.filter(req => 
        req.subject.toLowerCase().includes(searchTerm) ||
        req.requestId.toLowerCase().includes(searchTerm) ||
        req.selectedIssue.toLowerCase().includes(searchTerm)
      );
    }

    setFilteredRequests(filtered);
  };

  const handleFilterChange = (filterName, value) => {
    setFilters(prev => ({
      ...prev,
      [filterName]: value
    }));
  };

  const clearFilters = () => {
    setFilters({
      status: '',
      priority: '',
      requestType: '',
      search: ''
    });
  };

  const getStatusBadge = (status) => {
    const statusClasses = {
      'New': 'status-new',
      'Assigned': 'status-assigned',
      'In Progress': 'status-progress',
      'On Hold': 'status-hold',
      'Completed': 'status-completed',
      'Cancelled': 'status-cancelled'
    };
    return `status-badge ${statusClasses[status] || 'status-new'}`;
  };

  const getPriorityBadge = (priority) => {
    const priorityClasses = {
      'Low': 'priority-low',
      'Medium': 'priority-medium',
      'High': 'priority-high',
      'Critical': 'priority-critical'
    };
    return `priority-badge ${priorityClasses[priority] || 'priority-medium'}`;
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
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
      <div className="all-requests-container">
        <div className="page-header">
          <div className="header-content">
            <h1 className="page-title">All Maintenance Requests</h1>
            <p className="page-subtitle">View and manage all maintenance requests</p>
          </div>
          <div className="header-actions">
            <button 
              className="btn btn-primary"
              onClick={() => navigate('/maintenance/request/new')}
            >
              <i className="fas fa-plus"></i>
              New Request
            </button>
          </div>
        </div>

        {/* Filters */}
        <div className="filters-section">
          <div className="filters-row">
            <div className="filter-group">
              <label>Status</label>
              <select
                value={filters.status}
                onChange={(e) => handleFilterChange('status', e.target.value)}
              >
                <option value="">All Status</option>
                <option value="New">New</option>
                <option value="Assigned">Assigned</option>
                <option value="In Progress">In Progress</option>
                <option value="On Hold">On Hold</option>
                <option value="Completed">Completed</option>
                <option value="Cancelled">Cancelled</option>
              </select>
            </div>

            <div className="filter-group">
              <label>Priority</label>
              <select
                value={filters.priority}
                onChange={(e) => handleFilterChange('priority', e.target.value)}
              >
                <option value="">All Priority</option>
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
                <option value="Critical">Critical</option>
              </select>
            </div>

            <div className="filter-group">
              <label>Type</label>
              <select
                value={filters.requestType}
                onChange={(e) => handleFilterChange('requestType', e.target.value)}
              >
                <option value="">All Types</option>
                <option value="Corrective">Corrective</option>
                <option value="Preventive">Preventive</option>
              </select>
            </div>

            <div className="filter-group search-group">
              <label>Search</label>
              <div className="search-input">
                <i className="fas fa-search"></i>
                <input
                  type="text"
                  placeholder="Search by ID, subject, or issue..."
                  value={filters.search}
                  onChange={(e) => handleFilterChange('search', e.target.value)}
                />
              </div>
            </div>

            <div className="filter-actions">
              <button className="btn btn-secondary" onClick={clearFilters}>
                <i className="fas fa-times"></i>
                Clear
              </button>
            </div>
          </div>
        </div>

        {/* Results Summary */}
        <div className="results-summary">
          <span className="results-count">
            Showing {filteredRequests.length} of {requests.length} requests
          </span>
          <button className="btn btn-secondary" onClick={fetchRequests}>
            <i className="fas fa-sync-alt"></i>
            Refresh
          </button>
        </div>

        {/* Requests Table */}
        <div className="requests-table-container">
          {filteredRequests.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon">
                <i className="fas fa-clipboard-list"></i>
              </div>
              <h3 className="empty-state-title">No Requests Found</h3>
              <p className="empty-state-description">
                {requests.length === 0 
                  ? "No maintenance requests have been created yet."
                  : "No requests match your current filters."
                }
              </p>
              <button 
                className="btn btn-primary"
                onClick={() => navigate('/maintenance/request/new')}
              >
                <i className="fas fa-plus"></i>
                Create First Request
              </button>
            </div>
          ) : (
            <div className="table-container">
              <table className="requests-table">
                <thead>
                  <tr>
                    <th>Request ID</th>
                    <th>Subject</th>
                    <th>Type</th>
                    <th>Priority</th>
                    <th>Status</th>
                    <th>Issue</th>
                    <th>Requested By</th>
                    <th>Created</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredRequests.map((request) => (
                    <tr key={request._id}>
                      <td>
                        <span className="request-id">{request.requestId}</span>
                      </td>
                      <td>
                        <div className="subject-cell">
                          <span className="subject-text">{request.subject}</span>
                        </div>
                      </td>
                      <td>
                        <span className={`type-badge ${request.requestType.toLowerCase()}`}>
                          {request.requestType}
                        </span>
                      </td>
                      <td>
                        <span className={getPriorityBadge(request.priority)}>
                          {request.priority}
                        </span>
                      </td>
                      <td>
                        <span className={getStatusBadge(request.status)}>
                          {request.status}
                        </span>
                      </td>
                      <td>
                        <span className="issue-text">{request.selectedIssue}</span>
                      </td>
                      <td>
                        <div className="user-cell">
                          <span className="user-name">
                            {request.requestedBy?.name || 'Unknown'}
                          </span>
                          <span className="user-email">
                            {request.requestedBy?.email || ''}
                          </span>
                        </div>
                      </td>
                      <td>
                        <span className="date-text">
                          {formatDate(request.createdAt)}
                        </span>
                      </td>
                      <td>
                        <div className="action-buttons">
                          <button 
                            className="btn-icon btn-view"
                            title="View Details"
                            onClick={() => navigate(`/maintenance/request/${request._id}`)}
                          >
                            <i className="fas fa-eye"></i>
                          </button>
                          {(currentUser.role === 'Admin' || currentUser.role === 'Manager') && (
                            <button 
                              className="btn-icon btn-edit"
                              title="Edit Request"
                              onClick={() => navigate(`/maintenance/request/${request._id}/edit`)}
                            >
                              <i className="fas fa-edit"></i>
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </MainLayout>
  );
};

export default AllRequests;