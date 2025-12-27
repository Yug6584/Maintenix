import React, { useState, useEffect } from 'react';
import Cookies from 'js-cookie';
import toast from 'react-hot-toast';
import '../../styles/NotificationCenter.css';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const NotificationCenter = () => {
  const [notifications, setNotifications] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    fetchNotifications();
    
    // Simulate real-time notifications
    const interval = setInterval(() => {
      generateRealTimeNotification();
    }, 15000); // Every 15 seconds

    return () => clearInterval(interval);
  }, []);

  const fetchNotifications = async () => {
    try {
      const token = Cookies.get('maintenix_token');
      
      // For now, generate mock notifications
      const mockNotifications = [
        {
          id: 1,
          type: 'alert',
          title: 'Equipment Alert',
          message: 'CNC Machine Alpha requires immediate attention',
          timestamp: new Date(Date.now() - 5 * 60 * 1000),
          read: false,
          priority: 'high'
        },
        {
          id: 2,
          type: 'assignment',
          title: 'New Assignment',
          message: 'You have been assigned to maintenance request #MR-2024-001',
          timestamp: new Date(Date.now() - 15 * 60 * 1000),
          read: false,
          priority: 'medium'
        },
        {
          id: 3,
          type: 'completion',
          title: 'Task Completed',
          message: 'Preventive maintenance on Printer-Office-02 completed successfully',
          timestamp: new Date(Date.now() - 30 * 60 * 1000),
          read: true,
          priority: 'low'
        },
        {
          id: 4,
          type: 'system',
          title: 'System Update',
          message: 'Maintenix system will undergo maintenance tonight at 2 AM',
          timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000),
          read: true,
          priority: 'medium'
        }
      ];

      setNotifications(mockNotifications);
      setUnreadCount(mockNotifications.filter(n => !n.read).length);
    } catch (error) {
      console.error('Fetch notifications error:', error);
    }
  };

  const generateRealTimeNotification = () => {
    const notificationTypes = [
      {
        type: 'alert',
        title: 'Equipment Alert',
        messages: [
          'Equipment health score dropped below 30%',
          'Unusual vibration detected in Motor-Prod-05',
          'Temperature threshold exceeded on Server-IT-01'
        ],
        priority: 'high'
      },
      {
        type: 'assignment',
        title: 'New Assignment',
        messages: [
          'New maintenance request assigned to your team',
          'Urgent repair request requires immediate attention',
          'Preventive maintenance scheduled for tomorrow'
        ],
        priority: 'medium'
      },
      {
        type: 'completion',
        title: 'Task Update',
        messages: [
          'Maintenance request marked as completed',
          'Equipment back online after repair',
          'Work order closed successfully'
        ],
        priority: 'low'
      }
    ];

    const randomType = notificationTypes[Math.floor(Math.random() * notificationTypes.length)];
    const randomMessage = randomType.messages[Math.floor(Math.random() * randomType.messages.length)];

    const newNotification = {
      id: Date.now(),
      type: randomType.type,
      title: randomType.title,
      message: randomMessage,
      timestamp: new Date(),
      read: false,
      priority: randomType.priority
    };

    setNotifications(prev => [newNotification, ...prev.slice(0, 9)]); // Keep only 10 notifications
    setUnreadCount(prev => prev + 1);

    // Show toast notification
    toast.success(`${randomType.title}: ${randomMessage}`, {
      duration: 4000,
      icon: <i className={`fas ${getNotificationIcon(randomType.type)}`}></i>
    });
  };

  const markAsRead = (notificationId) => {
    setNotifications(prev => 
      prev.map(notification => 
        notification.id === notificationId 
          ? { ...notification, read: true }
          : notification
      )
    );
    
    setUnreadCount(prev => Math.max(0, prev - 1));
  };

  const markAllAsRead = () => {
    setNotifications(prev => 
      prev.map(notification => ({ ...notification, read: true }))
    );
    setUnreadCount(0);
  };

  const clearNotification = (notificationId) => {
    setNotifications(prev => prev.filter(n => n.id !== notificationId));
    const notification = notifications.find(n => n.id === notificationId);
    if (notification && !notification.read) {
      setUnreadCount(prev => Math.max(0, prev - 1));
    }
  };

  const getNotificationIcon = (type) => {
    const icons = {
      alert: 'fa-exclamation-triangle',
      assignment: 'fa-clipboard-list',
      completion: 'fa-check-circle',
      system: 'fa-cog'
    };
    return icons[type] || 'fa-bell';
  };

  const getPriorityColor = (priority) => {
    const colors = {
      high: '#ef4444',
      medium: '#f59e0b',
      low: '#10b981'
    };
    return colors[priority] || '#6b7280';
  };

  const formatTimestamp = (timestamp) => {
    const now = new Date();
    const diff = now - timestamp;
    const minutes = Math.floor(diff / (1000 * 60));
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));

    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    return `${days}d ago`;
  };

  return (
    <div className="notification-center">
      <button 
        className="notification-trigger"
        onClick={() => setIsOpen(!isOpen)}
      >
        <i className="fas fa-bell"></i>
        {unreadCount > 0 && (
          <span className="notification-badge">{unreadCount}</span>
        )}
      </button>

      {isOpen && (
        <div className="notification-dropdown">
          <div className="notification-header">
            <h3>Notifications</h3>
            {unreadCount > 0 && (
              <button 
                className="mark-all-read"
                onClick={markAllAsRead}
              >
                Mark all read
              </button>
            )}
          </div>

          <div className="notification-list">
            {notifications.length === 0 ? (
              <div className="no-notifications">
                <i className="fas fa-inbox"></i>
                <span>No notifications</span>
              </div>
            ) : (
              notifications.map(notification => (
                <div 
                  key={notification.id}
                  className={`notification-item ${!notification.read ? 'unread' : ''}`}
                  onClick={() => !notification.read && markAsRead(notification.id)}
                >
                  <div className="notification-content">
                    <div className="notification-icon">
                      <i className={`fas ${getNotificationIcon(notification.type)}`}></i>
                    </div>
                    <div className="notification-text">
                      <div className="notification-title">{notification.title}</div>
                      <div className="notification-message">{notification.message}</div>
                      <div className="notification-timestamp">
                        {formatTimestamp(notification.timestamp)}
                      </div>
                    </div>
                    <div 
                      className="notification-priority"
                      style={{ backgroundColor: getPriorityColor(notification.priority) }}
                    ></div>
                  </div>
                  <button 
                    className="notification-close"
                    onClick={(e) => {
                      e.stopPropagation();
                      clearNotification(notification.id);
                    }}
                  >
                    <i className="fas fa-times"></i>
                  </button>
                </div>
              ))
            )}
          </div>

          {notifications.length > 0 && (
            <div className="notification-footer">
              <button className="view-all-notifications">
                View all notifications
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default NotificationCenter;