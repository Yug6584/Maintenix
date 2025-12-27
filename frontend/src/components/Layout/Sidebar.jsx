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
        roles: ['Admin', 'Manager', 'Technician', 'Employee']
      }
    ];

    const roleSpecificItems = {
      Admin: [
        { icon: 'fas fa-users', label: 'User Management', path: '/admin/users' },
        { icon: 'fas fa-users-cog', label: 'Teams', path: '/admin/teams' },
        { icon: 'fas fa-columns', label: 'Maintenance Board', path: '/maintenance/board' },
        { icon: 'fas fa-plus-circle', label: 'New Request', path: '/maintenance/request/new' },
        { icon: 'fas fa-clipboard-list', label: 'All Requests', path: '/maintenance/requests' },
        { icon: 'fas fa-cogs', label: 'System Settings', path: '/admin/settings' }
      ],
      Manager: [
        { icon: 'fas fa-columns', label: 'Maintenance Board', path: '/maintenance/board' },
        { icon: 'fas fa-clipboard-list', label: 'Requests Overview', path: '/manager/requests' },
        { icon: 'fas fa-plus-circle', label: 'New Request', path: '/maintenance/request/new' },
        { icon: 'fas fa-users', label: 'Team Management', path: '/manager/teams' },
        { icon: 'fas fa-chart-line', label: 'Analytics', path: '/manager/analytics' },
        { icon: 'fas fa-calendar-alt', label: 'Scheduling', path: '/manager/schedule' }
      ],
      Technician: [
        { icon: 'fas fa-columns', label: 'My Board', path: '/maintenance/board' },
        { icon: 'fas fa-tasks', label: 'My Tasks', path: '/technician/tasks' },
        { icon: 'fas fa-plus-circle', label: 'New Request', path: '/maintenance/request/new' },
        { icon: 'fas fa-tools', label: 'Equipment', path: '/technician/equipment' },
        { icon: 'fas fa-clipboard-check', label: 'Work Orders', path: '/technician/workorders' },
        { icon: 'fas fa-history', label: 'Work History', path: '/technician/history' }
      ],
      Employee: [
        { icon: 'fas fa-columns', label: 'My Requests', path: '/maintenance/board' },
        { icon: 'fas fa-plus-circle', label: 'New Request', path: '/maintenance/request/new' },
        { icon: 'fas fa-list', label: 'Request History', path: '/employee/requests' },
        { icon: 'fas fa-desktop', label: 'My Equipment', path: '/employee/equipment' }
      ]
    };

    return [...baseItems, ...(roleSpecificItems[userRole] || [])];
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