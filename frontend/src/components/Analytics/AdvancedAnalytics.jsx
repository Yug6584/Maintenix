import React, { useState, useEffect } from 'react';
import { Line, Bar, Pie, Radar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  RadialLinearScale,
} from 'chart.js';
import Cookies from 'js-cookie';
import toast from 'react-hot-toast';
import '../../styles/AdvancedAnalytics.css';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  RadialLinearScale
);

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const AdvancedAnalytics = ({ userRole }) => {
  const [analyticsData, setAnalyticsData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [timeRange, setTimeRange] = useState('30d');
  const [selectedMetric, setSelectedMetric] = useState('requests');

  useEffect(() => {
    fetchAnalyticsData();
  }, [timeRange]);

  const fetchAnalyticsData = async () => {
    try {
      setIsLoading(true);
      const token = Cookies.get('maintenix_token');
      
      // For now, generate comprehensive mock analytics data
      const mockData = generateMockAnalyticsData(timeRange);
      setAnalyticsData(mockData);
      
    } catch (error) {
      console.error('Analytics data fetch error:', error);
      toast.error('Failed to load analytics data');
    } finally {
      setIsLoading(false);
    }
  };

  const generateMockAnalyticsData = (range) => {
    const days = range === '7d' ? 7 : range === '30d' ? 30 : 90;
    const labels = [];
    const requestsData = [];
    const completionData = [];
    const efficiencyData = [];

    for (let i = days - 1; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      labels.push(date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }));
      
      requestsData.push(Math.floor(Math.random() * 15) + 5);
      completionData.push(Math.floor(Math.random() * 12) + 3);
      efficiencyData.push(Math.floor(Math.random() * 20) + 75);
    }

    return {
      timeSeriesData: {
        labels,
        requests: requestsData,
        completions: completionData,
        efficiency: efficiencyData
      },
      teamPerformance: {
        mechanical: { requests: 45, completed: 42, efficiency: 93 },
        electrical: { requests: 38, completed: 35, efficiency: 92 },
        it: { requests: 22, completed: 21, efficiency: 95 }
      },
      equipmentHealth: {
        excellent: 6,
        good: 3,
        fair: 1,
        poor: 0
      },
      costAnalysis: {
        preventive: 15420,
        corrective: 8750,
        emergency: 3200,
        savings: 12300
      },
      priorityDistribution: {
        critical: 3,
        high: 8,
        medium: 15,
        low: 12
      },
      responseTimeMetrics: {
        average: 4.2,
        median: 3.8,
        p95: 8.5,
        target: 6.0
      }
    };
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top',
        labels: { 
          color: '#ffffff',
          usePointStyle: true,
          padding: 20
        }
      },
      tooltip: {
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        titleColor: '#ffffff',
        bodyColor: '#ffffff',
        borderColor: 'rgba(255, 255, 255, 0.2)',
        borderWidth: 1
      }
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

  const requestTrendData = {
    labels: analyticsData?.timeSeriesData.labels || [],
    datasets: [
      {
        label: 'New Requests',
        data: analyticsData?.timeSeriesData.requests || [],
        borderColor: '#3b82f6',
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
        tension: 0.4,
        fill: true,
      },
      {
        label: 'Completed',
        data: analyticsData?.timeSeriesData.completions || [],
        borderColor: '#10b981',
        backgroundColor: 'rgba(16, 185, 129, 0.1)',
        tension: 0.4,
        fill: true,
      }
    ],
  };

  const teamPerformanceData = {
    labels: ['Mechanical', 'Electrical', 'IT Support'],
    datasets: [
      {
        label: 'Efficiency %',
        data: [
          analyticsData?.teamPerformance.mechanical.efficiency || 0,
          analyticsData?.teamPerformance.electrical.efficiency || 0,
          analyticsData?.teamPerformance.it.efficiency || 0
        ],
        backgroundColor: [
          'rgba(59, 130, 246, 0.8)',
          'rgba(16, 185, 129, 0.8)',
          'rgba(245, 158, 11, 0.8)'
        ],
        borderColor: [
          '#3b82f6',
          '#10b981',
          '#f59e0b'
        ],
        borderWidth: 2,
      },
    ],
  };

  const equipmentHealthData = {
    labels: ['Excellent (90-100%)', 'Good (70-89%)', 'Fair (50-69%)', 'Poor (<50%)'],
    datasets: [
      {
        data: [
          analyticsData?.equipmentHealth.excellent || 0,
          analyticsData?.equipmentHealth.good || 0,
          analyticsData?.equipmentHealth.fair || 0,
          analyticsData?.equipmentHealth.poor || 0
        ],
        backgroundColor: [
          '#10b981',
          '#3b82f6',
          '#f59e0b',
          '#ef4444'
        ],
        borderWidth: 0,
      },
    ],
  };

  const costAnalysisData = {
    labels: ['Preventive', 'Corrective', 'Emergency', 'Savings'],
    datasets: [
      {
        label: 'Cost ($)',
        data: [
          analyticsData?.costAnalysis.preventive || 0,
          analyticsData?.costAnalysis.corrective || 0,
          analyticsData?.costAnalysis.emergency || 0,
          -(analyticsData?.costAnalysis.savings || 0) // Negative for savings
        ],
        backgroundColor: [
          'rgba(16, 185, 129, 0.8)',
          'rgba(245, 158, 11, 0.8)',
          'rgba(239, 68, 68, 0.8)',
          'rgba(59, 130, 246, 0.8)'
        ],
        borderColor: [
          '#10b981',
          '#f59e0b',
          '#ef4444',
          '#3b82f6'
        ],
        borderWidth: 2,
      },
    ],
  };

  if (isLoading) {
    return (
      <div className="analytics-loading">
        <div className="loading-spinner">
          <i className="fas fa-spinner fa-spin"></i>
          <span>Loading Advanced Analytics...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="advanced-analytics">
      {/* Header */}
      <div className="analytics-header">
        <div className="header-content">
          <h1>Advanced Analytics Dashboard</h1>
          <p>Comprehensive insights and performance metrics</p>
        </div>
        
        <div className="analytics-controls">
          <select 
            value={timeRange} 
            onChange={(e) => setTimeRange(e.target.value)}
            className="time-range-selector"
          >
            <option value="7d">Last 7 Days</option>
            <option value="30d">Last 30 Days</option>
            <option value="90d">Last 90 Days</option>
          </select>
          
          <select 
            value={selectedMetric} 
            onChange={(e) => setSelectedMetric(e.target.value)}
            className="metric-selector"
          >
            <option value="requests">Request Metrics</option>
            <option value="efficiency">Team Efficiency</option>
            <option value="costs">Cost Analysis</option>
            <option value="equipment">Equipment Health</option>
          </select>
        </div>
      </div>

      {/* Key Performance Indicators */}
      <div className="kpi-grid">
        <div className="kpi-card primary">
          <div className="kpi-icon">
            <i className="fas fa-chart-line"></i>
          </div>
          <div className="kpi-content">
            <h3>{analyticsData?.responseTimeMetrics.average || 0}h</h3>
            <p>Avg Response Time</p>
            <span className="kpi-trend positive">
              {analyticsData?.responseTimeMetrics.average < analyticsData?.responseTimeMetrics.target ? 'On Target' : 'Above Target'}
            </span>
          </div>
        </div>

        <div className="kpi-card success">
          <div className="kpi-icon">
            <i className="fas fa-bullseye"></i>
          </div>
          <div className="kpi-content">
            <h3>
              {Math.round(
                ((analyticsData?.teamPerformance.mechanical.efficiency || 0) +
                 (analyticsData?.teamPerformance.electrical.efficiency || 0) +
                 (analyticsData?.teamPerformance.it.efficiency || 0)) / 3
              )}%
            </h3>
            <p>Overall Efficiency</p>
            <span className="kpi-trend positive">+5% vs last period</span>
          </div>
        </div>

        <div className="kpi-card warning">
          <div className="kpi-icon">
            <i className="fas fa-dollar-sign"></i>
          </div>
          <div className="kpi-content">
            <h3>${(analyticsData?.costAnalysis.savings || 0).toLocaleString()}</h3>
            <p>Cost Savings</p>
            <span className="kpi-trend positive">+18% this month</span>
          </div>
        </div>

        <div className="kpi-card info">
          <div className="kpi-icon">
            <i className="fas fa-bolt"></i>
          </div>
          <div className="kpi-content">
            <h3>{analyticsData?.equipmentHealth.excellent || 0}</h3>
            <p>Excellent Health</p>
            <span className="kpi-trend neutral">Equipment status</span>
          </div>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="charts-grid">
        {/* Request Trends */}
        <div className="chart-card large">
          <div className="chart-header">
            <h3>Request Trends Over Time</h3>
            <div className="chart-actions">
              <button className="chart-action">
                <i className="fas fa-download"></i>
              </button>
              <button className="chart-action">
                <i className="fas fa-expand"></i>
              </button>
            </div>
          </div>
          <div className="chart-wrapper">
            <Line data={requestTrendData} options={chartOptions} />
          </div>
        </div>

        {/* Team Performance */}
        <div className="chart-card">
          <div className="chart-header">
            <h3>Team Performance</h3>
          </div>
          <div className="chart-wrapper">
            <Bar data={teamPerformanceData} options={chartOptions} />
          </div>
        </div>

        {/* Equipment Health */}
        <div className="chart-card">
          <div className="chart-header">
            <h3>Equipment Health</h3>
          </div>
          <div className="chart-wrapper">
            <Pie data={equipmentHealthData} options={chartOptions} />
          </div>
        </div>

        {/* Cost Analysis */}
        <div className="chart-card">
          <div className="chart-header">
            <h3>Cost Analysis</h3>
          </div>
          <div className="chart-wrapper">
            <Bar data={costAnalysisData} options={chartOptions} />
          </div>
        </div>
      </div>

      {/* Detailed Metrics Table */}
      <div className="metrics-table-container">
        <div className="table-header">
          <h3>Detailed Performance Metrics</h3>
          <button className="export-btn">
            <i className="fas fa-file-export"></i>
            Export Report
          </button>
        </div>
        
        <div className="metrics-table">
          <table>
            <thead>
              <tr>
                <th>Team</th>
                <th>Total Requests</th>
                <th>Completed</th>
                <th>Efficiency</th>
                <th>Avg Response Time</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>
                  <div className="team-cell">
                    <span className="team-indicator mechanical"></span>
                    Mechanical (T01)
                  </div>
                </td>
                <td>{analyticsData?.teamPerformance.mechanical.requests}</td>
                <td>{analyticsData?.teamPerformance.mechanical.completed}</td>
                <td>
                  <div className="efficiency-bar">
                    <div 
                      className="efficiency-fill"
                      style={{ width: `${analyticsData?.teamPerformance.mechanical.efficiency}%` }}
                    ></div>
                    <span>{analyticsData?.teamPerformance.mechanical.efficiency}%</span>
                  </div>
                </td>
                <td>3.8h</td>
                <td><span className="status-badge excellent">Excellent</span></td>
              </tr>
              <tr>
                <td>
                  <div className="team-cell">
                    <span className="team-indicator electrical"></span>
                    Electrical (T02)
                  </div>
                </td>
                <td>{analyticsData?.teamPerformance.electrical.requests}</td>
                <td>{analyticsData?.teamPerformance.electrical.completed}</td>
                <td>
                  <div className="efficiency-bar">
                    <div 
                      className="efficiency-fill"
                      style={{ width: `${analyticsData?.teamPerformance.electrical.efficiency}%` }}
                    ></div>
                    <span>{analyticsData?.teamPerformance.electrical.efficiency}%</span>
                  </div>
                </td>
                <td>4.2h</td>
                <td><span className="status-badge good">Good</span></td>
              </tr>
              <tr>
                <td>
                  <div className="team-cell">
                    <span className="team-indicator it"></span>
                    IT Support (T03)
                  </div>
                </td>
                <td>{analyticsData?.teamPerformance.it.requests}</td>
                <td>{analyticsData?.teamPerformance.it.completed}</td>
                <td>
                  <div className="efficiency-bar">
                    <div 
                      className="efficiency-fill"
                      style={{ width: `${analyticsData?.teamPerformance.it.efficiency}%` }}
                    ></div>
                    <span>{analyticsData?.teamPerformance.it.efficiency}%</span>
                  </div>
                </td>
                <td>2.9h</td>
                <td><span className="status-badge excellent">Excellent</span></td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* AI Insights Section */}
      <div className="ai-insights-section">
        <h3>AI-Powered Insights</h3>
        <div className="insights-grid">
          <div className="insight-card trend">
            <div className="insight-icon">
              <i className="fas fa-chart-line"></i>
            </div>
            <div className="insight-content">
              <h4>Trend Analysis</h4>
              <p>Request volume increased 15% this month. Consider adding temporary resources during peak periods.</p>
            </div>
          </div>
          
          <div className="insight-card prediction">
            <div className="insight-icon">
              <i className="fas fa-crystal-ball"></i>
            </div>
            <div className="insight-content">
              <h4>Predictive Alert</h4>
              <p>Based on current patterns, expect 23% more requests next week. Prepare preventive measures.</p>
            </div>
          </div>
          
          <div className="insight-card optimization">
            <div className="insight-icon">
              <i className="fas fa-bolt"></i>
            </div>
            <div className="insight-content">
              <h4>Optimization Opportunity</h4>
              <p>Redistributing 3 tasks from Electrical to IT team could improve overall efficiency by 8%.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdvancedAnalytics;