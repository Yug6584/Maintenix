import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import Cookies from 'js-cookie';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const AssignTechnicianModal = ({ request, teams, technicians, onClose, onAssign }) => {
  const [selectedTechnician, setSelectedTechnician] = useState('');
  const [workloadData, setWorkloadData] = useState([]);
  const [recommendations, setRecommendations] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (request) {
      fetchWorkloadRecommendations();
    }
  }, [request]);

  const fetchWorkloadRecommendations = async () => {
    try {
      setIsLoading(true);
      const token = Cookies.get('maintenix_token');
      
      const response = await fetch(`${API_BASE_URL}/maintenance/recommend-technician`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          teamId: request.assignedTeamId,
          priority: request.priority
        })
      });

      if (response.ok) {
        const data = await response.json();
        setRecommendations(data.data);
        
        // Auto-select the best recommendation
        if (data.data.bestMatch) {
          setSelectedTechnician(data.data.bestMatch.technician._id);
        }
      }
    } catch (error) {
      console.error('Fetch recommendations error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAssign = async () => {
    if (!selectedTechnician) {
      toast.error('Please select a technician');
      return;
    }

    try {
      const token = Cookies.get('maintenix_token');
      const response = await fetch(`${API_BASE_URL}/maintenance/requests/${request._id}/assign`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          technicianId: selectedTechnician
        })
      });

      if (response.ok) {
        toast.success('Technician assigned successfully');
        onAssign(request._id, selectedTechnician);
      } else {
        const error = await response.json();
        toast.error(error.message || 'Failed to assign technician');
      }
    } catch (error) {
      console.error('Assign technician error:', error);
      toast.error('Error assigning technician');
    }
  };

  const getRecommendationColor = (recommendation) => {
    switch (recommendation) {
      case 'Highly Recommended': return '#10b981';
      case 'Recommended': return '#f59e0b';
      case 'Available': return '#6b7280';
      case 'Overloaded': return '#ef4444';
      default: return '#6b7280';
    }
  };

  const getWorkloadStatus = (activeRequests) => {
    if (activeRequests === 0) return 'Free';
    if (activeRequests <= 2) return 'Light';
    if (activeRequests <= 4) return 'Moderate';
    if (activeRequests <= 6) return 'Heavy';
    return 'Overloaded';
  };

  return (
    <div className="modal-overlay">
      <div className="modal modal-large">
        <div className="modal-header">
          <h3>Assign Technician - {request.requestId}</h3>
          <button className="modal-close" onClick={onClose}>
            <i className="fas fa-times"></i>
          </button>
        </div>
        
        <div className="modal-body">
          {/* Request Info */}
          <div className="request-info">
            <h4>Request Details</h4>
            <div className="info-grid">
              <div className="info-item">
                <span className="label">Subject:</span>
                <span className="value">{request.subject}</span>
              </div>
              <div className="info-item">
                <span className="label">Priority:</span>
                <span className={`value priority-${request.priority.toLowerCase()}`}>
                  {request.priority}
                </span>
              </div>
              <div className="info-item">
                <span className="label">Team:</span>
                <span className="value">{request.assignedTeamId}</span>
              </div>
              <div className="info-item">
                <span className="label">Equipment:</span>
                <span className="value">{request.equipmentName || request.equipmentId}</span>
              </div>
            </div>
          </div>

          {/* Smart Recommendations */}
          {isLoading ? (
            <div className="loading-section">
              <i className="fas fa-spinner fa-spin"></i>
              <span>Analyzing workload and generating recommendations...</span>
            </div>
          ) : recommendations ? (
            <div className="recommendations-section">
              <h4>Smart Workload Recommendations</h4>
              
              {/* Team Capacity Overview */}
              <div className="team-capacity">
                <div className="capacity-item">
                  <span className="label">Team Capacity:</span>
                  <span className="value">
                    {recommendations.workloadAnalysis.currentLoad} / {recommendations.workloadAnalysis.totalCapacity}
                  </span>
                </div>
                <div className="capacity-item">
                  <span className="label">Utilization:</span>
                  <span className={`value utilization-${recommendations.workloadAnalysis.status.toLowerCase()}`}>
                    {recommendations.workloadAnalysis.utilization}%
                  </span>
                </div>
                <div className="capacity-item">
                  <span className="label">Average Workload:</span>
                  <span className="value">
                    {recommendations.workloadAnalysis.averageWorkload.toFixed(1)} tasks
                  </span>
                </div>
              </div>

              {/* Technician Recommendations */}
              <div className="technician-recommendations">
                {recommendations.recommendations.map((rec, index) => (
                  <div 
                    key={rec.technician._id}
                    className={`technician-option ${selectedTechnician === rec.technician._id ? 'selected' : ''}`}
                    onClick={() => setSelectedTechnician(rec.technician._id)}
                  >
                    <div className="technician-info">
                      <div className="technician-header">
                        <span className="technician-name">{rec.technician.name}</span>
                        {index === 0 && (
                          <span className="best-match">
                            <i className="fas fa-star"></i>
                            Best Match
                          </span>
                        )}
                      </div>
                      
                      <div className="technician-details">
                        <div className="detail-item">
                          <span className="label">Specialization:</span>
                          <span className="value">{rec.technician.specialization || 'General'}</span>
                        </div>
                        <div className="detail-item">
                          <span className="label">Active Tasks:</span>
                          <span className="value">{rec.workload.activeRequests}</span>
                        </div>
                        <div className="detail-item">
                          <span className="label">In Progress:</span>
                          <span className="value">{rec.workload.inProgressRequests}</span>
                        </div>
                        <div className="detail-item">
                          <span className="label">Workload Status:</span>
                          <span className="value">{getWorkloadStatus(rec.workload.activeRequests)}</span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="recommendation-badge">
                      <span 
                        className="recommendation-text"
                        style={{ color: getRecommendationColor(rec.recommendation) }}
                      >
                        {rec.recommendation}
                      </span>
                      <span className="score">Score: {rec.score}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="no-recommendations">
              <p>No technicians available for this team</p>
            </div>
          )}
        </div>

        <div className="modal-actions">
          <button className="btn btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button 
            className="btn btn-primary" 
            onClick={handleAssign}
            disabled={!selectedTechnician}
          >
            <i className="fas fa-user-check"></i>
            Assign Technician
          </button>
        </div>
      </div>
    </div>
  );
};

export default AssignTechnicianModal;