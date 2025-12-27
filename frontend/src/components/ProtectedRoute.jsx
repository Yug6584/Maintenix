import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import authService from '../services/authService';

const ProtectedRoute = ({ children, allowedRoles = [] }) => {
  const location = useLocation();
  const isAuthenticated = authService.isAuthenticated();
  const userRole = authService.getUserRole();

  // If not authenticated, redirect to login
  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // If roles are specified and user doesn't have required role
  if (allowedRoles.length > 0 && !authService.hasAnyRole(allowedRoles)) {
    // Redirect to user's role-appropriate dashboard
    const redirectUrl = authService.getRoleRedirectUrl(userRole);
    return <Navigate to={redirectUrl} replace />;
  }

  return children;
};

export default ProtectedRoute;