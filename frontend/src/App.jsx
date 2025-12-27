import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import Login from './components/Login';
import ProtectedRoute from './components/ProtectedRoute';
import MainLayout from './components/Layout/MainLayout';
import CreateRequest from './components/MaintenanceRequest/CreateRequest';
import AllRequests from './components/MaintenanceRequest/AllRequests';
import TeamsManagement from './components/Teams/TeamsManagement';
import UserManagement from './components/UserManagement/UserManagement';
import KanbanBoard from './components/KanbanBoard/KanbanBoard';
import authService from './services/authService';

// Dashboard Components with new layout
const AdminDashboard = () => (
  <MainLayout>
    <div className="page-header">
      <h1 className="page-title">Admin Dashboard</h1>
      <p className="page-subtitle">System overview and management</p>
    </div>
    
    <div className="stats-grid">
      <div className="stat-card">
        <div className="stat-card-header">
          <span className="stat-card-title">Total Users</span>
          <div className="stat-card-icon primary">
            <i className="fas fa-users"></i>
          </div>
        </div>
        <div className="stat-card-value">24</div>
        <div className="stat-card-change positive">
          <i className="fas fa-arrow-up"></i>
          +12% from last month
        </div>
      </div>
      
      <div className="stat-card">
        <div className="stat-card-header">
          <span className="stat-card-title">Active Equipment</span>
          <div className="stat-card-icon success">
            <i className="fas fa-cogs"></i>
          </div>
        </div>
        <div className="stat-card-value">156</div>
        <div className="stat-card-change positive">
          <i className="fas fa-arrow-up"></i>
          +5% from last month
        </div>
      </div>
      
      <div className="stat-card">
        <div className="stat-card-header">
          <span className="stat-card-title">Pending Requests</span>
          <div className="stat-card-icon warning">
            <i className="fas fa-clock"></i>
          </div>
        </div>
        <div className="stat-card-value">8</div>
        <div className="stat-card-change negative">
          <i className="fas fa-arrow-down"></i>
          -3% from last month
        </div>
      </div>
      
      <div className="stat-card">
        <div className="stat-card-header">
          <span className="stat-card-title">System Health</span>
          <div className="stat-card-icon success">
            <i className="fas fa-heartbeat"></i>
          </div>
        </div>
        <div className="stat-card-value">98%</div>
        <div className="stat-card-change positive">
          <i className="fas fa-arrow-up"></i>
          +2% from last month
        </div>
      </div>
    </div>
  </MainLayout>
);

const ManagerDashboard = () => (
  <MainLayout>
    <div className="page-header">
      <h1 className="page-title">Manager Dashboard</h1>
      <p className="page-subtitle">Team oversight and performance metrics</p>
    </div>
    
    <div className="stats-grid">
      <div className="stat-card">
        <div className="stat-card-header">
          <span className="stat-card-title">Team Performance</span>
          <div className="stat-card-icon primary">
            <i className="fas fa-chart-line"></i>
          </div>
        </div>
        <div className="stat-card-value">92%</div>
        <div className="stat-card-change positive">
          <i className="fas fa-arrow-up"></i>
          +8% from last month
        </div>
      </div>
      
      <div className="stat-card">
        <div className="stat-card-header">
          <span className="stat-card-title">Completed Tasks</span>
          <div className="stat-card-icon success">
            <i className="fas fa-check-circle"></i>
          </div>
        </div>
        <div className="stat-card-value">47</div>
        <div className="stat-card-change positive">
          <i className="fas fa-arrow-up"></i>
          +15% from last month
        </div>
      </div>
    </div>
  </MainLayout>
);

const TechnicianDashboard = () => (
  <MainLayout>
    <div className="page-header">
      <h1 className="page-title">Technician Dashboard</h1>
      <p className="page-subtitle">Your assigned tasks and work orders</p>
    </div>
    
    <div className="stats-grid">
      <div className="stat-card">
        <div className="stat-card-header">
          <span className="stat-card-title">Assigned Tasks</span>
          <div className="stat-card-icon primary">
            <i className="fas fa-tasks"></i>
          </div>
        </div>
        <div className="stat-card-value">12</div>
        <div className="stat-card-change">
          <i className="fas fa-minus"></i>
          No change
        </div>
      </div>
      
      <div className="stat-card">
        <div className="stat-card-header">
          <span className="stat-card-title">In Progress</span>
          <div className="stat-card-icon warning">
            <i className="fas fa-wrench"></i>
          </div>
        </div>
        <div className="stat-card-value">3</div>
        <div className="stat-card-change positive">
          <i className="fas fa-arrow-up"></i>
          +1 from yesterday
        </div>
      </div>
    </div>
  </MainLayout>
);

const EmployeeDashboard = () => (
  <MainLayout>
    <div className="page-header">
      <h1 className="page-title">Employee Dashboard</h1>
      <p className="page-subtitle">Submit requests and track your equipment</p>
    </div>
    
    <div className="stats-grid">
      <div className="stat-card">
        <div className="stat-card-header">
          <span className="stat-card-title">My Requests</span>
          <div className="stat-card-icon primary">
            <i className="fas fa-clipboard-list"></i>
          </div>
        </div>
        <div className="stat-card-value">5</div>
        <div className="stat-card-change positive">
          <i className="fas fa-arrow-up"></i>
          +2 this week
        </div>
      </div>
      
      <div className="stat-card">
        <div className="stat-card-header">
          <span className="stat-card-title">Equipment Status</span>
          <div className="stat-card-icon success">
            <i className="fas fa-desktop"></i>
          </div>
        </div>
        <div className="stat-card-value">Good</div>
        <div className="stat-card-change positive">
          <i className="fas fa-check"></i>
          All systems operational
        </div>
      </div>
    </div>
  </MainLayout>
);

function App() {
  return (
    <Router>
      <div className="App">
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 4000,
            style: {
              background: 'var(--grey-800)',
              color: 'var(--text-inverse)',
              borderRadius: 'var(--border-radius)',
            },
            success: {
              duration: 3000,
              iconTheme: {
                primary: 'var(--success)',
                secondary: 'var(--text-inverse)',
              },
            },
            error: {
              duration: 4000,
              iconTheme: {
                primary: 'var(--error)',
                secondary: 'var(--text-inverse)',
              },
            },
          }}
        />
        
        <Routes>
          {/* Public Routes */}
          <Route path="/login" element={<Login />} />
          
          {/* Protected Routes */}
          <Route
            path="/admin/dashboard"
            element={
              <ProtectedRoute allowedRoles={['Admin']}>
                <AdminDashboard />
              </ProtectedRoute>
            }
          />
          
          <Route
            path="/manager/dashboard"
            element={
              <ProtectedRoute allowedRoles={['Manager']}>
                <ManagerDashboard />
              </ProtectedRoute>
            }
          />
          
          <Route
            path="/technician/dashboard"
            element={
              <ProtectedRoute allowedRoles={['Technician']}>
                <TechnicianDashboard />
              </ProtectedRoute>
            }
          />
          
          <Route
            path="/employee/dashboard"
            element={
              <ProtectedRoute allowedRoles={['Employee']}>
                <EmployeeDashboard />
              </ProtectedRoute>
            }
          />
          
          {/* Kanban Board Routes */}
          <Route
            path="/maintenance/board"
            element={
              <ProtectedRoute>
                <KanbanBoard />
              </ProtectedRoute>
            }
          />
          
          {/* Maintenance Request Routes */}
          <Route
            path="/maintenance/request/new"
            element={
              <ProtectedRoute>
                <CreateRequest />
              </ProtectedRoute>
            }
          />
          
          <Route
            path="/maintenance/requests"
            element={
              <ProtectedRoute>
                <AllRequests />
              </ProtectedRoute>
            }
          />
          
          {/* Teams Management Routes */}
          <Route
            path="/admin/teams"
            element={
              <ProtectedRoute allowedRoles={['Admin']}>
                <TeamsManagement />
              </ProtectedRoute>
            }
          />
          
          {/* User Management Routes */}
          <Route
            path="/admin/users"
            element={
              <ProtectedRoute allowedRoles={['Admin']}>
                <UserManagement />
              </ProtectedRoute>
            }
          />
          
          {/* Default redirect */}
          <Route
            path="/"
            element={
              authService.isAuthenticated() ? (
                <Navigate 
                  to={authService.getRoleRedirectUrl(authService.getUserRole())} 
                  replace 
                />
              ) : (
                <Navigate to="/login" replace />
              )
            }
          />
          
          {/* Catch all route */}
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;