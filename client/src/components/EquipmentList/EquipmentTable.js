import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import HealthScoreBadge from '../common/HealthScoreBadge';
import StatusBadge from '../common/StatusBadge';
import Button from '../common/Button';
import './EquipmentTable.css';

const EquipmentTable = ({ equipment, onDelete }) => {
  const navigate = useNavigate();
  const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' });

  const handleSort = (key) => {
    let direction = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  const sortedEquipment = React.useMemo(() => {
    if (!sortConfig.key) return equipment;

    return [...equipment].sort((a, b) => {
      const aValue = a[sortConfig.key];
      const bValue = b[sortConfig.key];

      if (aValue < bValue) {
        return sortConfig.direction === 'asc' ? -1 : 1;
      }
      if (aValue > bValue) {
        return sortConfig.direction === 'asc' ? 1 : -1;
      }
      return 0;
    });
  }, [equipment, sortConfig]);

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric' 
    });
  };

  const getSortIndicator = (key) => {
    if (sortConfig.key !== key) return '';
    return sortConfig.direction === 'asc' ? ' ▲' : ' ▼';
  };

  return (
    <div className="equipment-table-container">
      <table className="equipment-table">
        <thead>
          <tr>
            <th onClick={() => handleSort('id')}>
              Equipment ID{getSortIndicator('id')}
            </th>
            <th onClick={() => handleSort('name')}>
              Equipment Name{getSortIndicator('name')}
            </th>
            <th onClick={() => handleSort('uniqueCode')}>
              Unique Code{getSortIndicator('uniqueCode')}
            </th>
            <th onClick={() => handleSort('department')}>
              Department{getSortIndicator('department')}
            </th>
            <th onClick={() => handleSort('purchasedOn')}>
              Purchased On{getSortIndicator('purchasedOn')}
            </th>
            <th onClick={() => handleSort('healthScore')}>
              Health Score{getSortIndicator('healthScore')}
            </th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {sortedEquipment.map((item) => (
            <tr key={item.id}>
              <td>{item.id}</td>
              <td>{item.name}</td>
              <td>{item.uniqueCode}</td>
              <td>{item.department}</td>
              <td>{formatDate(item.purchasedOn)}</td>
              <td>
                <HealthScoreBadge score={item.healthScore} />
              </td>
              <td>
                <StatusBadge status={item.status} />
              </td>
              <td>
                <div className="action-buttons">
                  <Button 
                    variant="secondary" 
                    onClick={() => navigate(`/equipment/${item.id}`)}
                  >
                    View Details
                  </Button>
                  <Button 
                    variant="danger" 
                    onClick={(e) => {
                      e.stopPropagation();
                      onDelete(item.id);
                    }}
                  >
                    🗑️ Delete
                  </Button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default EquipmentTable;
