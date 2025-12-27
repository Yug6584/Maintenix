import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import authService from '../../services/authService';
import toast from 'react-hot-toast';
import '../../styles/TopBar.css';

const TopBar = () => {
  const [showUserMenu, setShowUserMenu] = useState(false);
  const navigate = useNavigate();
  const user = authService.getCurrentUser();

  const handleLogout = async () => {
    try {
      await authService.logout();
      toast.success('Logged out successfully');
      navigate('/login', { replace: true });
    } catch (error) {
      console.error('Logout error:', error);
      toast.error('Error during logout');
    }
  };

  const toggleUserMenu = () => {
    setShowUserMenu(!showUserMenu);
  };

  // Close menu when clicking outside
  React.useEffect(() => {
    const handleClickOutside = (event) => {
      if (!event.target.closest('.user-menu-container')) {
        setShowUserMenu(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="topbar">
      <div className="topbar-left">
        <button className="sidebar-toggle">
          <i className="fas fa-bars"></i>
        </button>
        <div className="breadcrumb">
          <span className="breadcrumb-item">Dashboard</span>
        </div>
      </div>

      <div className="topbar-right">
        <div className="topbar-actions">
          {/* Notifications */}
          <button className="action-btn notification-btn">
            <i className="fas fa-bell"></i>
          </button>

          {/* Search */}
          <button className="action-btn search-btn">
            <i className="fas fa-search"></i>
          </button>

          {/* User Menu */}
          <div className="user-menu-container">
            <button 
              className="user-menu-trigger"
              onClick={toggleUserMenu}
            >
              <div className="user-avatar">
                <i className="fas fa-user"></i>
              </div>
              <div className="user-info">
                <span className="user-name">{user?.name}</span>
                <span className="user-role">{user?.role}</span>
              </div>
              <i className={`fas fa-chevron-down chevron ${showUserMenu ? 'open' : ''}`}></i>
            </button>

            {showUserMenu && (
              <div className="user-dropdown">
                <div className="dropdown-header">
                  <div className="user-details">
                    <div className="user-name">{user?.name}</div>
                    <div className="user-email">{user?.email}</div>
                  </div>
                </div>
                
                <div className="dropdown-divider"></div>
                
                <ul className="dropdown-menu">
                  <li>
                    <button className="dropdown-item">
                      <i className="fas fa-user"></i>
                      Profile
                    </button>
                  </li>
                  <li>
                    <button className="dropdown-item">
                      <i className="fas fa-cog"></i>
                      Settings
                    </button>
                  </li>
                  <li>
                    <button className="dropdown-item">
                      <i className="fas fa-question-circle"></i>
                      Help
                    </button>
                  </li>
                </ul>
                
                <div className="dropdown-divider"></div>
                
                <button 
                  className="dropdown-item logout-item"
                  onClick={handleLogout}
                >
                  <i className="fas fa-sign-out-alt"></i>
                  Logout
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default TopBar;