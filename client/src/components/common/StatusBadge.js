import React from 'react';
import './StatusBadge.css';

const StatusBadge = ({ status }) => {
  const getStatusClass = () => {
    switch (status) {
      case 'Active':
        return 'status-active';
      case 'Under Maintenance':
        return 'status-maintenance';
      case 'Scrapped':
        return 'status-scrapped';
      default:
        return 'status-active';
    }
  };
  
  return (
    <span className={`status-badge ${getStatusClass()}`}>
      {status}
    </span>
  );
};

export default StatusBadge;
