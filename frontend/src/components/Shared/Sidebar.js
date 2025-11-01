import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { 
  Home, 
  FileText, 
  BarChart3, 
  Map, 
  Users, 
  Settings,
  Camera,
  Clock,
  MessageSquare
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import './Shared.css';

const Sidebar = ({ isOpen, onClose }) => {
  const location = useLocation();
  const { user } = useAuth();

  const isActive = (path) => location.pathname === path;

  const adminLinks = [
    { path: '/admin', icon: Home, label: 'Dashboard' },
    { path: '/admin/issues', icon: FileText, label: 'Manage Issues' },
    { path: '/admin/analytics', icon: BarChart3, label: 'Analytics' },
    { path: '/admin/heatmap', icon: Map, label: 'Heatmap' },
    { path: '/admin/users', icon: Users, label: 'Users' },
    { path: '/admin/settings', icon: Settings, label: 'Settings' }
  ];

  const citizenLinks = [
    { path: '/dashboard', icon: Home, label: 'Dashboard' },
    { path: '/report', icon: Camera, label: 'Report Issue' },
    { path: '/track', icon: Clock, label: 'Track Issues' },
    { path: '/chat', icon: MessageSquare, label: 'AI Assistant' }
  ];

  const links = user?.role === 'admin' ? adminLinks : citizenLinks;

  return (
    <>
      {/* Overlay */}
      {isOpen && (
        <div className="sidebar-overlay" onClick={onClose} />
      )}

      {/* Sidebar */}
      <aside className={`sidebar ${isOpen ? 'open' : ''}`}>
        <div className="sidebar-header">
          <h2>JanSetu</h2>
          <p className="sidebar-subtitle">
            {user?.role === 'admin' ? 'Admin Panel' : 'Citizen Portal'}
          </p>
        </div>

        <nav className="sidebar-nav">
          {links.map((link) => {
            const Icon = link.icon;
            return (
              <Link
                key={link.path}
                to={link.path}
                className={`sidebar-link ${isActive(link.path) ? 'active' : ''}`}
                onClick={onClose}
              >
                <Icon size={20} />
                <span>{link.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <div className="sidebar-user-info">
            <div className="sidebar-user-avatar">
              {user?.name?.charAt(0).toUpperCase()}
            </div>
            <div>
              <p className="sidebar-user-name">{user?.name}</p>
              <p className="sidebar-user-role">{user?.role}</p>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;