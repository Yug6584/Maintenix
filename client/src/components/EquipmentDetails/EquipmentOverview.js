import React from 'react';
import HealthScoreBadge from '../common/HealthScoreBadge';
import StatusBadge from '../common/StatusBadge';
import './EquipmentOverview.css';

const EquipmentOverview = ({ equipment }) => {
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });
  };

  return (
    <div className="equipment-overview">
      <h2 className="equipment-name">{equipment.name}</h2>
      
      <div className="equipment-details-grid">
        <div className="detail-item">
          <span className="detail-label">Equipment ID</span>
          <span className="detail-value">{equipment.id}</span>
        </div>
        
        <div className="detail-item">
          <span className="detail-label">Unique Code</span>
          <span className="detail-value">{equipment.uniqueCode}</span>
        </div>
        
        <div className="detail-item">
          <span className="detail-label">Department</span>
          <span className="detail-value">{equipment.department}</span>
        </div>
        
        <div className="detail-item">
          <span className="detail-label">Location</span>
          <span className="detail-value">{equipment.location}</span>
        </div>
        
        <div className="detail-item">
          <span className="detail-label">Purchased On</span>
          <span className="detail-value">{formatDate(equipment.purchasedOn)}</span>
        </div>
        
        <div className="detail-item">
          <span className="detail-label">Status</span>
          <span className="detail-value">
            <StatusBadge status={equipment.status} />
          </span>
        </div>
        
        <div className="detail-item">
          <span className="detail-label">Health Score</span>
          <span className="detail-value">
            <HealthScoreBadge score={equipment.healthScore} size="large" />
          </span>
        </div>
      </div>
    </div>
  );
};

export default EquipmentOverview;
