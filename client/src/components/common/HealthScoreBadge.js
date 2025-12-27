import React from 'react';
import './HealthScoreBadge.css';

const getHealthScoreColor = (score) => {
  if (score >= 80) return 'green';
  if (score >= 50) return 'yellow';
  return 'red';
};

const HealthScoreBadge = ({ score, size = 'medium' }) => {
  const color = getHealthScoreColor(score);
  
  return (
    <span className={`health-score-badge health-score-${color} health-score-${size}`}>
      {score}
    </span>
  );
};

export default HealthScoreBadge;
