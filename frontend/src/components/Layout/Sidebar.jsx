import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import authService from '../../services/authService';
import '../../styles/Sidebar.css';

const Sidebar = () => {
  const location = useLocation();
  const user = authService.getCurrentUser();
  const userRole = user?.role;

  // Navigation items based on user role
  const getNavigationItems = () => {
    const baseItems = [
      {
        icon: 'fas fa-tachometer-alt',
        label: 'Dashboard',
        path: `/${userRole.toLowerCase()}/dashboard`,
        roles: ['Admin', 'Technician'] // Removed Manager and Employee
      }
    ];

    const roleSpecificItems = {
      Admin: [
        { icon: 'fas fa-users', label: 'User Management', path: '/admin/users' },
        { icon: 'fas fa-users-cog', label: 'Teams', path: '/admin/teams' },
        { icon: 'fas fa-columns', label: 'Maintenance Board', path: '/maintenance/board' },
        { icon: 'fas fa-plus-circle', label: 'New Request', path: '/maintenance/request/new' },
        { icon: 'fas fa-clipboard-list', label: 'All Requests', path: '/maintenance/requests' }
      ],
      Manager: [
        { icon: 'fas fa-columns', label: 'Maintenance Board', path: '/maintenance/board' },
        { icon: 'fas fa-clipboard-list', label: 'Requests Overview', path: '/manager/requests' },
        { icon: 'fas fa-plus-circle', label: 'New Request', path: '/maintenance/request/new' },
        { icon: 'fas fa-chart-line', label: 'Analytics', path: '/manager/analytics' }
      ],
      Technician: [
        { icon: 'fas fa-columns', label: 'My Board', path: '/maintenance/board' }
      ],
      Employee: [
        { icon: 'fas fa-columns', label: 'My Requests', path: '/maintenance/board' },
        { icon: 'fas fa-plus-circle', label: 'New Request', path: '/maintenance/request/new' }
      ]
    };

    // Filter base items by role
    const filteredBaseItems = baseItems.filter(item => 
      !item.roles || item.roles.includes(userRole)
    );

    return [...filteredBaseItems, ...(roleSpecificItems[userRole] || [])];
  };

  const navigationItems = getNavigationItems();

  return (
    <div className="sidebar">
      <div className="sidebar-header">
        <div className="logo">
          <i className="fas fa-tools"></i>
          <span className="logo-text">Maintenix</span>
        </div>
      </div>

      <nav className="sidebar-nav">
        <ul className="nav-list">
          {navigationItems.map((item, index) => (
            <li key={index} className="nav-item">
              <NavLink
                to={item.path}
                className={({ isActive }) =>
                  `nav-link ${isActive ? 'active' : ''}`
                }
              >
                <i className={item.icon}></i>
                <span className="nav-text">{item.label}</span>
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      <div className="sidebar-footer">
        <div className="user-info">
          <div className="user-avatar">
            <i className="fas fa-user"></i>
          </div>
          <div className="user-details">
            <div className="user-name">{user?.name}</div>
            <div className="user-role">{user?.role}</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;