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
import Cookies from 'js-cookie';
import toast from 'react-hot-toast';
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

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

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
  const [isLoading, setIsLoading] = useState(true);
  const [dashboardData, setDashboardData] = useState(null);

  useEffect(() => {
    fetchDashboardData();
    
    // Simulate real-time data updates
    const interval = setInterval(() => {
      updateRealTimeMetrics();
      addRealTimeActivity();
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  const fetchDashboardData = async () => {
    try {
      setIsLoading(true);
      const token = Cookies.get('maintenix_token');
      
      // Fetch dashboard analytics
      const response = await fetch(`${API_BASE_URL}/maintenance/dashboard-analytics`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        setDashboardData(data.data);
        setMetrics(prev => ({
          ...prev,
          totalRequests: data.data.totalRequests || 0,
          activeRequests: data.data.activeRequests || 0,
          completedToday: data.data.completedToday || 0,
          avgResponseTime: data.data.avgResponseTime || 0
        }));
      }
      
      // Fetch AI insights
      fetchAIInsights();
      
    } catch (error) {
      console.error('Dashboard data fetch error:', error);
      toast.error('Failed to load dashboard data');
    } finally {
      setIsLoading(false);
    }
  };

  const fetchAIInsights = async () => {
    try {
      const token = Cookies.get('maintenix_token');
      
      // Fetch preventive triggers
      const response = await fetch(`${API_BASE_URL}/maintenance/preventive-triggers`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        setAlerts(data.data?.triggers || []);
      }
    } catch (error) {
      console.error('AI insights fetch error:', error);
    }
  };

  const updateRealTimeMetrics = () => {
    setMetrics(prev => ({
      ...prev,
      totalRequests: prev.totalRequests + Math.floor(Math.random() * 2),
      activeRequests: Math.max(0, prev.activeRequests + (Math.random() > 0.7 ? 1 : -1)),
      completedToday: prev.completedToday + (Math.random() > 0.8 ? 1 : 0),
      equipmentHealth: Math.max(70, Math.min(100, prev.equipmentHealth + (Math.random() - 0.5) * 2)),
      teamEfficiency: Math.max(80, Math.min(100, prev.teamEfficiency + (Math.random() - 0.5) * 1)),
      costSavings: prev.costSavings + Math.floor(Math.random() * 100)
    }));
  };

  const addRealTimeActivity = () => {
    const activities = [
      { type: 'request_created', message: 'New maintenance request created', icon: 'fa-plus-circle' },
      { type: 'request_completed', message: 'Maintenance request completed', icon: 'fa-check-circle' },
      { type: 'equipment_alert', message: 'Equipment health alert triggered', icon: 'fa-exclamation-triangle' },
      { type: 'technician_assigned', message: 'Technician assigned to request', icon: 'fa-user-cog' },
      { type: 'preventive_scheduled', message: 'Preventive maintenance scheduled', icon: 'fa-wrench' }
    ];
    
    const activity = activities[Math.floor(Math.random() * activities.length)];
    
    setRealTimeData(prev => [
      ...prev.slice(-9),
      {
        time: new Date().toLocaleTimeString(),
        message: activity.message,
        type: activity.type,
        icon: activity.icon,
        id: Date.now()
      }
    ]);
  };

  const handleSchedulePreventive = async (equipmentId) => {
    try {
      const token = Cookies.get('maintenix_token');
      
      const response = await fetch(`${API_BASE_URL}/maintenance/schedule-preventive`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ equipmentId })
      });
      
      if (response.ok) {
        toast.success('Preventive maintenance scheduled successfully!');
        fetchAIInsights(); // Refresh insights
      } else {
        toast.error('Failed to schedule preventive maintenance');
      }
    } catch (error) {
      console.error('Schedule preventive error:', error);
      toast.error('Error scheduling preventive maintenance');
    }
  };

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
        data: realTimeData.map((d, index) => index * 10 + Math.random() * 20),
        borderColor: '#00ff88',
        backgroundColor: 'rgba(0, 255, 136, 0.1)',
        tension: 0.4,
        fill: true,
      },
    ],
  };

  const doughnutData = {
    labels: ['Completed', 'In Progress', 'New', 'Overdue'],
    datasets: [
      {
        data: [
          dashboardData?.completedRequests || 45,
          dashboardData?.inProgressRequests || 25,
          dashboardData?.newRequests || 20,
          dashboardData?.overdueRequests || 10
        ],
        backgroundColor: ['#00ff88', '#ffaa00', '#0088ff', '#ff4444'],
        borderWidth: 0,
      },
    ],
  };

  const teamEfficiencyData = {
    labels: ['Mechanical', 'Electrical', 'IT Support'],
    datasets: [
      {
        label: 'Team Efficiency %',
        data: [92, 88, 95],
        backgroundColor: ['rgba(59, 130, 246, 0.8)', 'rgba(16, 185, 129, 0.8)', 'rgba(245, 158, 11, 0.8)'],
        borderColor: ['#3b82f6', '#10b981', '#f59e0b'],
        borderWidth: 2,
      },
    ],
  };

  if (isLoading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner">
          <i className="fas fa-spinner fa-spin"></i>
          <span>Loading AI-Powered Dashboard...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="realtime-dashboard">
      {/* Header with Live Indicator */}
      <div className="dashboard-header">
        <div className="header-content">
          <h1>AI-Powered Maintenance Command Center</h1>
          <div className="live-indicator">
            <div className="pulse-dot"></div>
            <span>LIVE</span>
          </div>
        </div>
      </div>

      {/* Key Metrics Cards */}
      <div className="metrics-grid">
        <div className="metric-card primary">
          <div className="metric-icon">
            <i className="fas fa-bullseye"></i>
          </div>
          <div className="metric-content">
            <h3>{metrics.totalRequests}</h3>
            <p>Total Requests</p>
            <span className="trend up">+12% today</span>
          </div>
        </div>

        <div className="metric-card success">
          <div className="metric-icon">
            <i className="fas fa-bolt"></i>
          </div>
          <div className="metric-content">
            <h3>{metrics.activeRequests}</h3>
            <p>Active Now</p>
            <span className="trend neutral">Real-time</span>
          </div>
        </div>

        <div className="metric-card warning">
          <div className="metric-icon">
            <i className="fas fa-trophy"></i>
          </div>
          <div className="metric-content">
            <h3>{metrics.completedToday}</h3>
            <p>Completed Today</p>
            <span className="trend up">+8% vs yesterday</span>
          </div>
        </div>

        <div className="metric-card info">
          <div className="metric-icon">
            <i className="fas fa-brain"></i>
          </div>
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
            <h3>Real-Time Activity Stream</h3>
            <div className="chart-wrapper">
              <Line data={lineChartData} options={chartOptions} />
            </div>
          </div>

          <div className="chart-card">
            <h3>Request Distribution</h3>
            <div className="chart-wrapper">
              <Doughnut data={doughnutData} options={chartOptions} />
            </div>
          </div>
        </div>

        {/* AI Insights Panel */}
        <div className="ai-insights">
          <h3>AI Insights & Predictions</h3>
          <div className="insights-list">
            {alerts.length > 0 ? (
              alerts.slice(0, 3).map((alert, index) => (
                <div key={index} className={`insight-item ${alert.severity?.toLowerCase() || 'info'}`}>
                  <div className="insight-icon">
                    <i className={`fas ${alert.severity === 'High' ? 'fa-exclamation-triangle' : alert.severity === 'Medium' ? 'fa-exclamation-circle' : 'fa-lightbulb'}`}></i>
                  </div>
                  <div className="insight-content">
                    <h4>{alert.equipmentName} Alert</h4>
                    <p>{alert.triggerReason}</p>
                    <button 
                      className="insight-action"
                      onClick={() => handleSchedulePreventive(alert.equipmentId)}
                    >
                      Schedule Maintenance
                    </button>
                  </div>
                </div>
              ))
            ) : (
              <>
                <div className="insight-item success">
                  <div className="insight-icon">
                    <i className="fas fa-lightbulb"></i>
                  </div>
                  <div className="insight-content">
                    <h4>Optimization Opportunity</h4>
                    <p>Reassigning 3 tasks could improve team efficiency by 15%</p>
                    <button className="insight-action">Apply Suggestion</button>
                  </div>
                </div>

                <div className="insight-item info">
                  <div className="insight-icon">
                    <i className="fas fa-chart-line"></i>
                  </div>
                  <div className="insight-content">
                    <h4>Performance Trend</h4>
                    <p>Team productivity increased 23% this week</p>
                    <button className="insight-action">View Details</button>
                  </div>
                </div>

                <div className="insight-item critical">
                  <div className="insight-icon">
                    <i className="fas fa-bullseye"></i>
                  </div>
                  <div className="insight-content">
                    <h4>Predictive Analysis</h4>
                    <p>AI models suggest scheduling preventive maintenance for 2 equipment items</p>
                    <button className="insight-action">Review Predictions</button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Advanced Analytics Charts */}
      <div className="analytics-section">
        <div className="chart-card">
          <h3>Team Performance Analytics</h3>
          <div className="chart-wrapper">
            <Bar data={teamEfficiencyData} options={chartOptions} />
          </div>
        </div>
      </div>

      {/* Real-time Activity Feed - Hidden for Admin */}
      {userRole !== 'Admin' && (
        <div className="activity-feed">
          <h3>Live Activity Feed</h3>
          <div className="feed-container">
            {realTimeData.slice(-5).reverse().map((activity, index) => (
              <div key={activity.id || index} className={`activity-item ${activity.type}`}>
                <div className="activity-time">{activity.time}</div>
                <div className="activity-content">
                  <span className="activity-icon">
                    <i className={`fas ${
                      activity.type === 'request_created' ? 'fa-plus-circle' :
                      activity.type === 'request_completed' ? 'fa-check-circle' :
                      activity.type === 'equipment_alert' ? 'fa-exclamation-triangle' :
                      activity.type === 'technician_assigned' ? 'fa-user-cog' :
                      activity.type === 'preventive_scheduled' ? 'fa-wrench' : 'fa-bell'
                    }`}></i>
                  </span>
                  {activity.message}
                </div>
              </div>
            ))}
            {realTimeData.length === 0 && (
              <div className="activity-item">
                <div className="activity-content">
                  <span className="activity-icon">
                    <i className="fas fa-satellite-dish"></i>
                  </span>
                  Waiting for real-time updates...
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Cost Savings Tracker - Hidden for Admin */}
      {userRole !== 'Admin' && (
        <div className="savings-tracker">
          <div className="savings-card">
            <h3>Cost Savings This Month</h3>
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
      )}
    </div>
  );
};

export default RealTimeDashboard;