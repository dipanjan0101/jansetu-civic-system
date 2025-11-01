import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { MapPin, Bell, User, Menu, X, LogOut, Settings } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useNotification } from '../../context/NotificationContext';
import './Shared.css';

const Navbar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuth();
  const { notifications } = useNotification();
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);

  const unreadCount = notifications.length;

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const isActive = (path) => {
    return location.pathname === path;
  };

  const citizenLinks = [
    { path: '/dashboard', label: 'Dashboard' },
    { path: '/report', label: 'Report Issue' },
    { path: '/track', label: 'Track Issues' }
  ];

  const adminLinks = [
    { path: '/admin', label: 'Dashboard' },
    { path: '/admin/issues', label: 'Manage Issues' },
    { path: '/admin/analytics', label: 'Analytics' },
    { path: '/admin/heatmap', label: 'Heatmap' }
  ];

  const links = user?.role === 'admin' ? adminLinks : citizenLinks;

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <div className="navbar-brand" onClick={() => navigate(user?.role === 'admin' ? '/admin' : '/dashboard')}>
          <div className="brand-icon">
            <MapPin size={28} />
          </div>
          <span className="brand-text">JanSetu</span>
        </div>

        {/* Desktop Navigation */}
        <div className="navbar-links">
          {links.map(link => (
            <Link
              key={link.path}
              to={link.path}
              className={`nav-link ${isActive(link.path) ? 'active' : ''}`}
            >
              {link.label}
            </Link>
          ))}
        </div>

        {/* Right Section */}
        <div className="navbar-actions">
          {/* Notifications */}
          <div className="navbar-action-item">
            <button
              className="icon-button"
              onClick={() => setShowNotifications(!showNotifications)}
            >
              <Bell size={20} />
              {unreadCount > 0 && (
                <span className="notification-badge">{unreadCount}</span>
              )}
            </button>

            {showNotifications && (
              <div className="dropdown-menu notifications-menu">
                <div className="dropdown-header">
                  <h3>Notifications</h3>
                  <span className="notification-count">{unreadCount} new</span>
                </div>
                <div className="notifications-list">
                  {notifications.length > 0 ? (
                    notifications.slice(0, 5).map((notif) => (
                      <div key={notif.id} className="notification-item">
                        <div className="notification-content">
                          <p className="notification-title">
                            {notif.type === 'status_update' ? 'Status Updated' : 'New Issue'}
                          </p>
                          <p className="notification-text">
                            {notif.data.title}
                          </p>
                          <span className="notification-time">
                            {new Date(notif.timestamp).toLocaleTimeString()}
                          </span>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="empty-notifications">
                      <Bell size={32} />
                      <p>No new notifications</p>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* User Menu */}
          <div className="navbar-action-item">
            <button
              className="user-button"
              onClick={() => setShowUserMenu(!showUserMenu)}
            >
              <div className="user-avatar">
                <User size={18} />
              </div>
              <span className="user-name">{user?.name}</span>
            </button>

            {showUserMenu && (
              <div className="dropdown-menu user-menu">
                <div className="user-menu-header">
                  <div className="user-avatar-large">
                    <User size={24} />
                  </div>
                  <div>
                    <p className="user-menu-name">{user?.name}</p>
                    <p className="user-menu-email">{user?.email}</p>
                    <span className="user-role-badge">{user?.role}</span>
                  </div>
                </div>
                <div className="user-menu-divider" />
                <button className="user-menu-item">
                  <Settings size={18} />
                  Settings
                </button>
                <button className="user-menu-item" onClick={handleLogout}>
                  <LogOut size={18} />
                  Logout
                </button>
              </div>
            )}
          </div>

          {/* Mobile Menu Toggle */}
          <button
            className="mobile-menu-button"
            onClick={() => setShowMobileMenu(!showMobileMenu)}
          >
            {showMobileMenu ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {showMobileMenu && (
        <div className="mobile-menu">
          {links.map(link => (
            <Link
              key={link.path}
              to={link.path}
              className={`mobile-menu-link ${isActive(link.path) ? 'active' : ''}`}
              onClick={() => setShowMobileMenu(false)}
            >
              {link.label}
            </Link>
          ))}
          <div className="mobile-menu-divider" />
          <button className="mobile-menu-link" onClick={handleLogout}>
            <LogOut size={18} />
            Logout
          </button>
        </div>
      )}
    </nav>
  );
};

export default Navbar;