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
import RealTimeDashboard from './components/Dashboard/RealTimeDashboard';
import AdvancedAnalytics from './components/Analytics/AdvancedAnalytics';
import authService from './services/authService';

// Enhanced Dashboard Components
const AdminDashboard = () => (
  <MainLayout>
    <RealTimeDashboard userRole="Admin" />
  </MainLayout>
);

const ManagerDashboard = () => (
  <MainLayout>
    <RealTimeDashboard userRole="Manager" />
  </MainLayout>
);

const TechnicianDashboard = () => (
  <MainLayout>
    <RealTimeDashboard userRole="Technician" />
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
          
          {/* Analytics Routes */}
          <Route
            path="/manager/analytics"
            element={
              <ProtectedRoute allowedRoles={['Manager', 'Admin']}>
                <MainLayout>
                  <AdvancedAnalytics userRole="Manager" />
                </MainLayout>
              </ProtectedRoute>
            }
          />
          
          <Route
            path="/admin/analytics"
            element={
              <ProtectedRoute allowedRoles={['Admin']}>
                <MainLayout>
                  <AdvancedAnalytics userRole="Admin" />
                </MainLayout>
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