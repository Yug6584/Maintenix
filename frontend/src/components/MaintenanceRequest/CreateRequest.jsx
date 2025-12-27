import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import MainLayout from '../Layout/MainLayout';
import '../../styles/CreateRequest.css';

const CreateRequest = () => {
  const [formData, setFormData] = useState({
    subject: '',
    description: '',
    requestType: 'Corrective',
    priority: 'Medium',
    equipmentId: '',
    selectedIssue: '',
    scheduledDate: '',
    estimatedDuration: '',
    notes: '',
    // ML Model inputs
    equipmentAge: '',
    warrantyStatus: 'valid',
    healthScore: '',
    breakdowns30d: '',
    avgDailyUsage: ''
  });

  const [equipment, setEquipment] = useState([]);
  const [availableIssues, setAvailableIssues] = useState([]);
  const [assignmentInfo, setAssignmentInfo] = useState(null);
  const [mlPrediction, setMlPrediction] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const navigate = useNavigate();

  // Fetch equipment on component mount
  useEffect(() => {
    fetchEquipment();
  }, []);

  // Fetch issues when equipment is selected
  useEffect(() => {
    if (formData.equipmentId) {
      const selectedEquipment = equipment.find(eq => eq.equipmentId === formData.equipmentId);
      if (selectedEquipment) {
        fetchEquipmentIssues(selectedEquipment.name);
      }
    } else {
      setAvailableIssues([]);
      setAssignmentInfo(null);
    }
  }, [formData.equipmentId, equipment]);

  // Auto-assign when issue is selected
  useEffect(() => {
    if (formData.equipmentId && formData.selectedIssue) {
      const selectedEquipment = equipment.find(eq => eq.equipmentId === formData.equipmentId);
      if (selectedEquipment) {
        autoAssignTechnician(selectedEquipment.name, formData.selectedIssue);
      }
    }
  }, [formData.selectedIssue, formData.equipmentId, equipment]);

  // Trigger ML prediction when all required ML fields are filled
  useEffect(() => {
    if (formData.equipmentId && formData.equipmentAge && formData.healthScore && 
        formData.breakdowns30d && formData.avgDailyUsage) {
      predictRiskAndPriority();
    }
  }, [formData.equipmentId, formData.equipmentAge, formData.healthScore, 
      formData.breakdowns30d, formData.avgDailyUsage, formData.warrantyStatus]);

  const fetchEquipment = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/maintenance/equipment', {
        headers: {
          'Authorization': `Bearer ${document.cookie.split('maintenix_token=')[1]?.split(';')[0]}`
        }
      });
      const result = await response.json();
      
      if (result.success) {
        setEquipment(result.data);
      } else {
        toast.error('Failed to fetch equipment');
      }
    } catch (error) {
      console.error('Fetch equipment error:', error);
      toast.error('Error fetching equipment');
    }
  };

  const fetchEquipmentIssues = async (equipmentName) => {
    try {
      setIsLoading(true);
      const response = await fetch(`http://localhost:5000/api/maintenance/equipment/${encodeURIComponent(equipmentName)}/issues`, {
        headers: {
          'Authorization': `Bearer ${document.cookie.split('maintenix_token=')[1]?.split(';')[0]}`
        }
      });
      const result = await response.json();
      
      if (result.success) {
        setAvailableIssues(result.data.issues);
      } else {
        toast.error('Failed to fetch equipment issues');
      }
    } catch (error) {
      console.error('Fetch equipment issues error:', error);
      toast.error('Error fetching equipment issues');
    } finally {
      setIsLoading(false);
    }
  };

  const autoAssignTechnician = async (equipmentName, selectedIssue) => {
    try {
      const response = await fetch('http://localhost:5000/api/maintenance/auto-assign', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${document.cookie.split('maintenix_token=')[1]?.split(';')[0]}`
        },
        body: JSON.stringify({ equipmentName, selectedIssue })
      });
      const result = await response.json();
      
      if (result.success) {
        setAssignmentInfo(result.data);
      } else {
        toast.error('Failed to auto-assign technician');
      }
    } catch (error) {
      console.error('Auto-assign error:', error);
      toast.error('Error during auto-assignment');
    }
  };

  const predictRiskAndPriority = async () => {
    try {
      if (!formData.equipmentId || !formData.equipmentAge || !formData.healthScore || 
          !formData.breakdowns30d || !formData.avgDailyUsage) {
        return;
      }

      const mlInput = {
        equipment_id: formData.equipmentId,
        equipment_age_days: parseInt(formData.equipmentAge) * 365, // Convert years to days
        warranty_expired: formData.warrantyStatus === 'expired' ? 1 : 0,
        health_score: parseInt(formData.healthScore),
        breakdowns_30d: parseInt(formData.breakdowns30d),
        avg_daily_usage_30d: parseFloat(formData.avgDailyUsage)
      };

      const response = await fetch('http://localhost:5000/api/maintenance/ml-predict', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${document.cookie.split('maintenix_token=')[1]?.split(';')[0]}`
        },
        body: JSON.stringify(mlInput)
      });
      const result = await response.json();
      
      if (result.success) {
        setMlPrediction(result.data);
        // Auto-update priority based on ML prediction
        setFormData(prev => ({
          ...prev,
          priority: result.data.priority
        }));
      } else {
        console.error('ML prediction failed:', result.message);
      }
    } catch (error) {
      console.error('ML prediction error:', error);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.equipmentId || !formData.selectedIssue) {
      toast.error('Please select equipment and issue');
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch('http://localhost:5000/api/maintenance/requests', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${document.cookie.split('maintenix_token=')[1]?.split(';')[0]}`
        },
        body: JSON.stringify(formData)
      });
      const result = await response.json();
      
      if (result.success) {
        toast.success('Maintenance request created successfully!');
        navigate('/maintenance/requests');
      } else {
        toast.error(result.message || 'Failed to create maintenance request');
      }
    } catch (error) {
      console.error('Create request error:', error);
      toast.error('Error creating maintenance request');
    } finally {
      setIsSubmitting(false);
    }
  };

  const selectedEquipment = equipment.find(eq => eq.equipmentId === formData.equipmentId);

  return (
    <MainLayout>
      <div className="create-request-container">
        <div className="page-header">
          <h1 className="page-title">Create Maintenance Request</h1>
          <p className="page-subtitle">Submit a new maintenance request for equipment</p>
        </div>

        <div className="request-form-card">
          <form onSubmit={handleSubmit} className="request-form">
            {/* Basic Information */}
            <div className="form-section">
              <h3 className="section-title">Basic Information</h3>
              
              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="subject">Subject *</label>
                  <input
                    type="text"
                    id="subject"
                    name="subject"
                    value={formData.subject}
                    onChange={handleInputChange}
                    placeholder="Brief description of the issue"
                    required
                    maxLength={200}
                  />
                </div>
                
                <div className="form-group">
                  <label htmlFor="requestType">Request Type *</label>
                  <select
                    id="requestType"
                    name="requestType"
                    value={formData.requestType}
                    onChange={handleInputChange}
                    required
                  >
                    <option value="Corrective">Corrective</option>
                    <option value="Preventive">Preventive</option>
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="description">Description *</label>
                <textarea
                  id="description"
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  placeholder="Detailed description of the issue or maintenance required"
                  required
                  maxLength={1000}
                  rows={4}
                />
              </div>
            </div>

            {/* Equipment Selection */}
            <div className="form-section">
              <h3 className="section-title">Equipment Selection</h3>
              
              <div className="form-group">
                <label htmlFor="equipmentId">Select Equipment *</label>
                <select
                  id="equipmentId"
                  name="equipmentId"
                  value={formData.equipmentId}
                  onChange={handleInputChange}
                  required
                >
                  <option value="">-- Select Equipment --</option>
                  {equipment.map(eq => (
                    <option key={eq.equipmentId} value={eq.equipmentId}>
                      {eq.name} ({eq.uniqueCode}) - {eq.location}
                    </option>
                  ))}
                </select>
              </div>

              {selectedEquipment && (
                <div className="equipment-info">
                  <div className="info-card">
                    <h4>Equipment Details</h4>
                    <div className="info-grid">
                      <div className="info-item">
                        <span className="label">Name:</span>
                        <span className="value">{selectedEquipment.name}</span>
                      </div>
                      <div className="info-item">
                        <span className="label">Code:</span>
                        <span className="value">{selectedEquipment.uniqueCode}</span>
                      </div>
                      <div className="info-item">
                        <span className="label">Location:</span>
                        <span className="value">{selectedEquipment.location}</span>
                      </div>
                      <div className="info-item">
                        <span className="label">Category:</span>
                        <span className="value">{selectedEquipment.category}</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {availableIssues.length > 0 && (
                <div className="form-group">
                  <label htmlFor="selectedIssue">Select Issue *</label>
                  <select
                    id="selectedIssue"
                    name="selectedIssue"
                    value={formData.selectedIssue}
                    onChange={handleInputChange}
                    required
                  >
                    <option value="">-- Select Issue --</option>
                    {availableIssues.map((issue, index) => (
                      <option key={index} value={issue}>
                        {issue}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>

            {/* ML Model Inputs for Risk & Priority Prediction */}
            {formData.equipmentId && (
              <div className="form-section">
                <h3 className="section-title">Equipment Analysis Data</h3>
                <p className="section-subtitle">Provide equipment data for AI-powered risk and priority assessment</p>
                
                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="equipmentAge">Equipment Age (Years) *</label>
                    <input
                      type="number"
                      id="equipmentAge"
                      name="equipmentAge"
                      value={formData.equipmentAge}
                      onChange={handleInputChange}
                      placeholder="e.g., 3"
                      min="0"
                      max="20"
                      step="0.1"
                      required
                    />
                    <small className="field-help">How many years since equipment was purchased</small>
                  </div>
                  
                  <div className="form-group">
                    <label htmlFor="warrantyStatus">Warranty Status *</label>
                    <select
                      id="warrantyStatus"
                      name="warrantyStatus"
                      value={formData.warrantyStatus}
                      onChange={handleInputChange}
                      required
                    >
                      <option value="valid">Valid Warranty</option>
                      <option value="expired">Expired Warranty</option>
                    </select>
                    <small className="field-help">Current warranty status of the equipment</small>
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="healthScore">Equipment Health Score (0-100) *</label>
                    <input
                      type="number"
                      id="healthScore"
                      name="healthScore"
                      value={formData.healthScore}
                      onChange={handleInputChange}
                      placeholder="e.g., 75"
                      min="0"
                      max="100"
                      required
                    />
                    <small className="field-help">Overall health rating: 100=Excellent, 75=Good, 50=Fair, 25=Poor</small>
                  </div>
                  
                  <div className="form-group">
                    <label htmlFor="breakdowns30d">Breakdowns (Last 30 Days) *</label>
                    <input
                      type="number"
                      id="breakdowns30d"
                      name="breakdowns30d"
                      value={formData.breakdowns30d}
                      onChange={handleInputChange}
                      placeholder="e.g., 2"
                      min="0"
                      max="30"
                      required
                    />
                    <small className="field-help">Number of breakdowns in the past 30 days</small>
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="avgDailyUsage">Average Daily Usage (Hours) *</label>
                  <input
                    type="number"
                    id="avgDailyUsage"
                    name="avgDailyUsage"
                    value={formData.avgDailyUsage}
                    onChange={handleInputChange}
                    placeholder="e.g., 8.5"
                    min="0"
                    max="24"
                    step="0.1"
                    required
                  />
                  <small className="field-help">Average hours of daily usage over the past 30 days</small>
                </div>
              </div>
            )}

            {/* ML Prediction Results */}
            {mlPrediction && (
              <div className="form-section">
                <h3 className="section-title">AI Risk & Priority Assessment</h3>
                <div className="ml-prediction-card">
                  <div className="prediction-grid">
                    <div className="prediction-item">
                      <span className="label">Failure Risk:</span>
                      <span className={`value risk-${mlPrediction.failure_risk.toLowerCase()}`}>
                        {mlPrediction.failure_risk}
                      </span>
                    </div>
                    <div className="prediction-item">
                      <span className="label">Recommended Priority:</span>
                      <span className={`value priority-${mlPrediction.priority.toLowerCase()}`}>
                        {mlPrediction.priority}
                      </span>
                    </div>
                    <div className="prediction-item">
                      <span className="label">Confidence Score:</span>
                      <span className="value">
                        {Math.round(mlPrediction.confidence * 100)}%
                      </span>
                    </div>
                    {mlPrediction.equipment_name && (
                      <div className="prediction-item">
                        <span className="label">Equipment:</span>
                        <span className="value">{mlPrediction.equipment_name}</span>
                      </div>
                    )}
                  </div>
                  
                  {mlPrediction.confidence < 0.7 && (
                    <div className="confidence-warning">
                      <i className="fas fa-exclamation-triangle"></i>
                      <span>Low confidence prediction. Consider manual review.</span>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Auto Assignment Info */}
            {assignmentInfo && (
              <div className="form-section">
                <h3 className="section-title">Auto Assignment</h3>
                <div className="assignment-info">
                  <div className="assignment-card">
                    <div className="assignment-details">
                      <div className="assignment-item">
                        <span className="label">Assigned Team:</span>
                        <span className="value">{assignmentInfo.assignedTeam.teamName}</span>
                      </div>
                      <div className="assignment-item">
                        <span className="label">Assigned Technician:</span>
                        <span className="value">{assignmentInfo.assignedTechnician.name}</span>
                      </div>
                      <div className="assignment-item">
                        <span className="label">Specialization:</span>
                        <span className="value">{assignmentInfo.assignedTechnician.specialization}</span>
                      </div>
                      <div className="assignment-item">
                        <span className="label">Experience:</span>
                        <span className="value">{assignmentInfo.assignedTechnician.experience} years</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Additional Details */}
            <div className="form-section">
              <h3 className="section-title">Additional Details</h3>
              
              <div className="form-group">
                <label htmlFor="notes">Additional Notes</label>
                <textarea
                  id="notes"
                  name="notes"
                  value={formData.notes}
                  onChange={handleInputChange}
                  placeholder="Any additional information or special instructions"
                  maxLength={500}
                  rows={4}
                />
              </div>
            </div>

            {/* Form Actions */}
            <div className="form-actions">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => navigate(-1)}
                disabled={isSubmitting}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn btn-primary"
                disabled={isSubmitting || !formData.equipmentId || !formData.selectedIssue}
              >
                {isSubmitting ? (
                  <>
                    <i className="fas fa-spinner fa-spin"></i>
                    Creating Request...
                  </>
                ) : (
                  <>
                    <i className="fas fa-plus"></i>
                    Create Request
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </MainLayout>
  );
};

export default CreateRequest;