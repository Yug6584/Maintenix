import React from 'react';
import './ServiceHistoryTable.css';

const ServiceHistoryTable = ({ serviceHistory }) => {
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric' 
    });
  };

  if (serviceHistory.length === 0) {
    return (
      <div className="service-history-empty">
        <p>No service records found for this equipment.</p>
      </div>
    );
  }

  return (
    <div className="service-history-table-container">
      <table className="service-history-table">
        <thead>
          <tr>
            <th>Service Date</th>
            <th>Type</th>
            <th>Issue / Activity</th>
            <th>Technician</th>
            <th>Duration</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {serviceHistory.map((record) => (
            <tr key={record.id}>
              <td>{formatDate(record.serviceDate)}</td>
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
  );
};

export default ServiceHistoryTable;
