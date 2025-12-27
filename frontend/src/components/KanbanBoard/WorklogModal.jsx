import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import Cookies from 'js-cookie';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const WorklogModal = ({ request, onClose, onUpdate }) => {
  const [workLog, setWorkLog] = useState([]);
  const [newLogEntry, setNewLogEntry] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isAddingLog, setIsAddingLog] = useState(false);

  useEffect(() => {
    if (request) {
      fetchWorkLog();
    }
  }, [request]);

  const fetchWorkLog = async () => {
    try {
      setIsLoading(true);
      const token = Cookies.get('maintenix_token');
      
      const response = await fetch(`${API_BASE_URL}/maintenance/requests/${request._id}/worklog`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        setWorkLog(data.data || []);
      }
    } catch (error) {
      console.error('Fetch worklog error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const addLogEntry = async () => {
    if (!newLogEntry.trim()) {
      toast.error('Please enter log details');
      return;
    }

    try {
      setIsAddingLog(true);
      const token = Cookies.get('maintenix_token');
      
      const response = await fetch(`${API_BASE_URL}/maintenance/requests/${request._id}/worklog`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          action: 'Work Update',
          notes: newLogEntry
        })
      });

      if (response.ok) {
        const data = await response.json();
        setWorkLog(prev => [data.data, ...prev]);
        setNewLogEntry('');
        toast.success('Work log entry added');
        onUpdate(); // Refresh the main board
      } else {
        const error = await response.json();
        toast.error(error.message || 'Failed to add log entry');
      }
    } catch (error) {
      console.error('Add log entry error:', error);
      toast.error('Error adding log entry');
    } finally {
      setIsAddingLog(false);
    }
  };

  const formatDateTime = (date) => {
    return new Date(date).toLocaleString();
  };

  const getActionIcon = (action) => {
    const icons = {
      'Work Started': 'fas fa-play text-success',
      'Work Paused': 'fas fa-pause text-warning',
      'Work Completed': 'fas fa-check text-success',
      'Work Update': 'fas fa-edit text-info',
      'Marked as Scrap': 'fas fa-trash text-danger',
      'Assigned': 'fas fa-user-plus text-primary',
      'Status Changed': 'fas fa-exchange-alt text-info'
    };
    return icons[action] || 'fas fa-info-circle text-secondary';
  };

  const formatDuration = (totalMinutes) => {
    if (!totalMinutes) return 'N/A';
    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;
    return `${hours}h ${minutes}m`;
  };

  return (
    <div className="modal-overlay">
      <div className="modal modal-large">
        <div className="modal-header">
          <h3>Work Log - {request.requestId}</h3>
          <button className="modal-close" onClick={onClose}>
            <i className="fas fa-times"></i>
          </button>
        </div>
        
        <div className="modal-body">
          {/* Request Summary */}
          <div className="request-summary">
            <div className="summary-grid">
              <div className="summary-item">
                <span className="label">Subject:</span>
                <span className="value">{request.subject}</span>
              </div>
              <div className="summary-item">
                <span className="label">Status:</span>
                <span className={`value status-${request.status.toLowerCase().replace(' ', '-')}`}>
                  {request.status}
                </span>
              </div>
              <div className="summary-item">
                <span className="label">Priority:</span>
                <span className={`value priority-${request.priority.toLowerCase()}`}>
                  {request.priority}
                </span>
              </div>
              <div className="summary-item">
                <span className="label">Total Time:</span>
                <span className="value">
                  {formatDuration(request.timeTracking?.totalTime)}
                </span>
              </div>
            </div>
          </div>

          {/* Time Tracking Info */}
          {request.timeTracking && (
            <div className="time-tracking">
              <h4>Time Tracking</h4>
              <div className="tracking-grid">
                {request.timeTracking.startTime && (
                  <div className="tracking-item">
                    <span className="label">Started:</span>
                    <span className="value">{formatDateTime(request.timeTracking.startTime)}</span>
                  </div>
                )}
                {request.timeTracking.endTime && (
                  <div className="tracking-item">
                    <span className="label">Completed:</span>
                    <span className="value">{formatDateTime(request.timeTracking.endTime)}</span>
                  </div>
                )}
                <div className="tracking-item">
                  <span className="label">Total Time:</span>
                  <span className="value">{formatDuration(request.timeTracking.totalTime)}</span>
                </div>
                {request.estimatedDuration && (
                  <div className="tracking-item">
                    <span className="label">Estimated:</span>
                    <span className="value">{formatDuration(request.estimatedDuration * 60)}</span>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Add New Log Entry */}
          <div className="add-log-section">
            <h4>Add Work Log Entry</h4>
            <div className="add-log-form">
              <textarea
                value={newLogEntry}
                onChange={(e) => setNewLogEntry(e.target.value)}
                placeholder="Describe the work performed, issues encountered, parts used, etc..."
                rows={3}
                className="form-control"
              />
              <button 
                className="btn btn-primary"
                onClick={addLogEntry}
                disabled={isAddingLog || !newLogEntry.trim()}
              >
                {isAddingLog ? (
                  <>
                    <i className="fas fa-spinner fa-spin"></i>
                    Adding...
                  </>
                ) : (
                  <>
                    <i className="fas fa-plus"></i>
                    Add Entry
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Work Log Entries */}
          <div className="worklog-section">
            <h4>Work Log History</h4>
            
            {isLoading ? (
              <div className="loading-section">
                <i className="fas fa-spinner fa-spin"></i>
                <span>Loading work log...</span>
              </div>
            ) : workLog.length > 0 ? (
              <div className="worklog-timeline">
                {workLog.map((entry, index) => (
                  <div key={index} className="timeline-entry">
                    <div className="timeline-marker">
                      <i className={getActionIcon(entry.action)}></i>
                    </div>
                    <div className="timeline-content">
                      <div className="entry-header">
                        <span className="entry-action">{entry.action}</span>
                        <span className="entry-time">{formatDateTime(entry.timestamp)}</span>
                      </div>
                      {entry.notes && (
                        <div className="entry-notes">{entry.notes}</div>
                      )}
                      {entry.performedBy && (
                        <div className="entry-user">
                          <i className="fas fa-user"></i>
                          <span>{entry.performedBy.name || 'System'}</span>
                        </div>
                      )}
                      {entry.attachments && entry.attachments.length > 0 && (
                        <div className="entry-attachments">
                          <i className="fas fa-paperclip"></i>
                          <span>{entry.attachments.length} attachment(s)</span>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="empty-worklog">
                <i className="fas fa-clipboard-list"></i>
                <p>No work log entries yet</p>
              </div>
            )}
          </div>
        </div>

        <div className="modal-actions">
          <button className="btn btn-secondary" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default WorklogModal;