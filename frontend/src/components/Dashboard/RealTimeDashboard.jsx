import React, { useState, useEffect } from 'react';
import { Line, Doughnut, Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  BarElement,
} from 'chart.js';
import '../../styles/RealTimeDashboard.css';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  BarElement
);

const RealTimeDashboard = ({ userRole }) => {
  const [metrics, setMetrics] = useState({
    totalRequests: 0,
    activeRequests: 0,
    completedToday: 0,
    avgResponseTime: 0,
    equipmentHealth: 85,
    teamEfficiency: 92,
    predictiveAlerts: 3,
    costSavings: 15420
  });

  const [realTimeData, setRealTimeData] = useState([]);
  const [alerts, setAlerts] = useState([]);

  useEffect(() => {
    // Simulate real-time data updates
    const interval = setInterval(() => {
      setMetrics(prev => ({
        ...prev,
        totalRequests: prev.totalRequests + Math.floor(Math.random() * 2),
        activeRequests: Math.max(0, prev.activeRequests + (Math.random() > 0.7 ? 1 : -1)),
        completedToday: prev.completedToday + (Math.random() > 0.8 ? 1 : 0),
        equipmentHealth: Math.max(70, Math.min(100, prev.equipmentHealth + (Math.random() - 0.5) * 2)),
        teamEfficiency: Math.max(80, Math.min(100, prev.teamEfficiency + (Math.random() - 0.5) * 1))
      }));

      // Add real-time activity
      setRealTimeData(prev => [
        ...prev.slice(-9),
        {
          time: new Date().toLocaleTimeString(),
          value: Math.floor(Math.random() * 100),
          type: ['request_created', 'request_completed', 'equipment_alert'][Math.floor(Math.random() * 3)]
        }
      ]);
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top',
        labels: { color: '#ffffff' }
      },
    },
    scales: {
      y: {
        ticks: { color: '#ffffff' },
        grid: { color: 'rgba(255,255,255,0.1)' }
      },
      x: {
        ticks: { color: '#ffffff' },
        grid: { color: 'rgba(255,255,255,0.1)' }
      }
    }
  };

  const lineChartData = {
    labels: realTimeData.map(d => d.time),
    datasets: [
      {
        label: 'System Activity',
        data: realTimeData.map(d => d.value),
        borderColor: '#00ff88',
        backgroundColor: 'rgba(0, 255, 136, 0.1)',
        tension: 0.4,
      },
    ],
  };

  const doughnutData = {
    labels: ['Completed', 'In Progress', 'New', 'Overdue'],
    datasets: [
      {
        data: [45, 25, 20, 10],
        backgroundColor: ['#00ff88', '#ffaa00', '#0088ff', '#ff4444'],
        borderWidth: 0,
      },
    ],
  };

  return (
    <div className="realtime-dashboard">
      {/* Header with Live Indicator */}
      <div className="dashboard-header">
        <div className="header-content">
          <h1>🚀 AI-Powered Maintenance Command Center</h1>
          <div className="live-indicator">
            <div className="pulse-dot"></div>
            <span>LIVE</span>
          </div>
        </div>
      </div>

      {/* Key Metrics Cards */}
      <div className="metrics-grid">
        <div className="metric-card primary">
          <div className="metric-icon">🎯</div>
          <div className="metric-content">
            <h3>{metrics.totalRequests}</h3>
            <p>Total Requests</p>
            <span className="trend up">+12% today</span>
          </div>
        </div>

        <div className="metric-card success">
          <div className="metric-icon">⚡</div>
          <div className="metric-content">
            <h3>{metrics.activeRequests}</h3>
            <p>Active Now</p>
            <span className="trend neutral">Real-time</span>
          </div>
        </div>

        <div className="metric-card warning">
          <div className="metric-icon">🏆</div>
          <div className="metric-content">
            <h3>{metrics.completedToday}</h3>
            <p>Completed Today</p>
            <span className="trend up">+8% vs yesterday</span>
          </div>
        </div>

        <div className="metric-card info">
          <div className="metric-icon">🧠</div>
          <div className="metric-content">
            <h3>{metrics.predictiveAlerts}</h3>
            <p>AI Predictions</p>
            <span className="trend down">-2 from yesterday</span>
          </div>
        </div>
      </div>

      {/* Advanced Analytics Section */}
      <div className="analytics-section">
        <div className="chart-container">
          <div className="chart-card">
            <h3>🔥 Real-Time Activity Stream</h3>
            <div className="chart-wrapper">
              <Line data={lineChartData} options={chartOptions} />
            </div>
          </div>

          <div className="chart-card">
            <h3>📊 Request Distribution</h3>
            <div className="chart-wrapper">
              <Doughnut data={doughnutData} options={chartOptions} />
            </div>
          </div>
        </div>

        {/* AI Insights Panel */}
        <div className="ai-insights">
          <h3>🤖 AI Insights & Predictions</h3>
          <div className="insights-list">
            <div className="insight-item critical">
              <div className="insight-icon">🚨</div>
              <div className="insight-content">
                <h4>Equipment Alert</h4>
                <p>CNC Machine Alpha showing 85% failure probability in next 48h</p>
                <button className="insight-action">Schedule Maintenance</button>
              </div>
            </div>

            <div className="insight-item success">
              <div className="insight-icon">💡</div>
              <div className="insight-content">
                <h4>Optimization Opportunity</h4>
                <p>Reassigning 3 tasks could improve team efficiency by 15%</p>
                <button className="insight-action">Apply Suggestion</button>
              </div>
            </div>

            <div className="insight-item info">
              <div className="insight-icon">📈</div>
              <div className="insight-content">
                <h4>Performance Trend</h4>
                <p>Team productivity increased 23% this week</p>
                <button className="insight-action">View Details</button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Real-time Activity Feed */}
      <div className="activity-feed">
        <h3>⚡ Live Activity Feed</h3>
        <div className="feed-container">
          {realTimeData.slice(-5).reverse().map((activity, index) => (
            <div key={index} className={`activity-item ${activity.type}`}>
              <div className="activity-time">{activity.time}</div>
              <div className="activity-content">
                {activity.type === 'request_created' && '🆕 New maintenance request created'}
                {activity.type === 'request_completed' && '✅ Maintenance request completed'}
                {activity.type === 'equipment_alert' && '⚠️ Equipment health alert triggered'}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Cost Savings Tracker */}
      <div className="savings-tracker">
        <div className="savings-card">
          <h3>💰 Cost Savings This Month</h3>
          <div className="savings-amount">${metrics.costSavings.toLocaleString()}</div>
          <div className="savings-breakdown">
            <div className="saving-item">
              <span>Preventive Maintenance</span>
              <span>$8,420</span>
            </div>
            <div className="saving-item">
              <span>Optimized Scheduling</span>
              <span>$4,200</span>
            </div>
            <div className="saving-item">
              <span>Reduced Downtime</span>
              <span>$2,800</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RealTimeDashboard;