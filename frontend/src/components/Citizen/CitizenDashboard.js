import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './Citizen.css';

const CitizenDashboard = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    inProgress: 0,
    resolved: 0
  });
  const [recentIssues, setRecentIssues] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const token = localStorage.getItem('token');
      
      // Fetch user profile
      const userRes = await fetch('http://localhost:5000/api/auth/profile', {
        headers: { 'Authorization': Bearer ${token} }
      });
      const userData = await userRes.json();
      setUser(userData);

      // Fetch user statistics
      const statsRes = await fetch('http://localhost:5000/api/issues/my-stats', {
        headers: { 'Authorization': Bearer ${token} }
      });
      const statsData = await statsRes.json();
      setStats(statsData);

      // Fetch recent issues
      const issuesRes = await fetch('http://localhost:5000/api/issues/my-issues?limit=5', {
        headers: { 'Authorization': Bearer ${token} }
      });
      const issuesData = await issuesRes.json();
      setRecentIssues(issuesData);

      // Fetch announcements
      const announcementsRes = await fetch('http://localhost:5000/api/announcements');
      const announcementsData = await announcementsRes.json();
      setAnnouncements(announcementsData.slice(0, 3));

      setLoading(false);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      'Reported': '#fbbf24',
      'Assigned': '#3b82f6',
      'In Progress': '#8b5cf6',
      'Resolved': '#10b981',
      'Rejected': '#ef4444'
    };
    return colors[status] || '#6b7280';
  };

  const getPriorityBadge = (priority) => {
    const styles = {
      'High': 'priority-high',
      'Medium': 'priority-medium',
      'Low': 'priority-low'
    };
    return styles[priority] || 'priority-low';
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Loading dashboard...</p>
      </div>
    );
  }

  return (
    <div className="citizen-dashboard">
      {/* Header Section */}
      <div className="dashboard-header">
        <div className="welcome-section">
          <h1>Welcome back, {user?.name || 'Citizen'}! 👋</h1>
          <p>Track your reported issues and help improve your community</p>
        </div>
        <button 
          className="btn-report-issue"
          onClick={() => navigate('/citizen/report')}
        >
          <span className="btn-icon">+</span>
          Report New Issue
        </button>
      </div>

      {/* Statistics Cards */}
      <div className="stats-grid">
        <div className="stat-card total">
          <div className="stat-icon">📊</div>
          <div className="stat-content">
            <h3>{stats.total}</h3>
            <p>Total Reports</p>
          </div>
        </div>
        <div className="stat-card pending">
          <div className="stat-icon">⏳</div>
          <div className="stat-content">
            <h3>{stats.pending}</h3>
            <p>Pending</p>
          </div>
        </div>
        <div className="stat-card progress">
          <div className="stat-icon">🔧</div>
          <div className="stat-content">
            <h3>{stats.inProgress}</h3>
            <p>In Progress</p>
          </div>
        </div>
        <div className="stat-card resolved">
          <div className="stat-icon">✅</div>
          <div className="stat-content">
            <h3>{stats.resolved}</h3>
            <p>Resolved</p>
          </div>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="dashboard-content">
        {/* Recent Issues Section */}
        <div className="content-section recent-issues-section">
          <div className="section-header">
            <h2>Recent Reports</h2>
            <button 
              className="view-all-btn"
              onClick={() => navigate('/citizen/track')}
            >
              View All →
            </button>
          </div>
          
          {recentIssues.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">📭</div>
              <h3>No Issues Reported Yet</h3>
              <p>Start by reporting your first civic issue</p>
              <button 
                className="btn-primary"
                onClick={() => navigate('/citizen/report')}
              >
                Report Issue
              </button>
            </div>
          ) : (
            <div className="issues-list">
              {recentIssues.map((issue) => (
                <div key={issue._id} className="issue-card-mini">
                  <div className="issue-thumbnail">
                    {issue.media && issue.media[0] ? (
                      <img src={issue.media[0]} alt="Issue" />
                    ) : (
                      <div className="no-image">📷</div>
                    )}
                  </div>
                  <div className="issue-info">
                    <div className="issue-header-mini">
                      <h4>{issue.title}</h4>
                      <span 
                        className={priority-badge ${getPriorityBadge(issue.priority)}}
                      >
                        {issue.priority}
                      </span>
                    </div>
                    <p className="issue-category">
                      <span className="category-icon">🏷</span>
                      {issue.category}
                    </p>
                    <p className="issue-location">
                      <span className="location-icon">📍</span>
                      {issue.location?.address || 'Location not available'}
                    </p>
                    <div className="issue-meta">
                      <span 
                        className="status-badge"
                        style={{ backgroundColor: getStatusColor(issue.status) }}
                      >
                        {issue.status}
                      </span>
                      <span className="issue-date">
                        {new Date(issue.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                  <button 
                    className="view-details-btn"
                    onClick={() => navigate(/citizen/issue/${issue._id})}
                  >
                    View Details →
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Announcements Section */}
        <div className="content-section announcements-section">
          <div className="section-header">
            <h2>📢 Announcements</h2>
          </div>
          
          {announcements.length === 0 ? (
            <div className="empty-announcements">
              <p>No announcements at the moment</p>
            </div>
          ) : (
            <div className="announcements-list">
              {announcements.map((announcement) => (
                <div key={announcement._id} className="announcement-card">
                  <div className="announcement-icon">
                    {announcement.type === 'alert' ? '🚨' : 
                     announcement.type === 'update' ? '📰' : 
                     announcement.type === 'maintenance' ? '🔧' : '📣'}
                  </div>
                  <div className="announcement-content">
                    <h4>{announcement.title}</h4>
                    <p>{announcement.message}</p>
                    <span className="announcement-date">
                      {new Date(announcement.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="quick-actions">
        <h2>Quick Actions</h2>
        <div className="actions-grid">
          <div 
            className="action-card"
            onClick={() => navigate('/citizen/report')}
          >
            <div className="action-icon">📝</div>
            <h3>Report Issue</h3>
            <p>Submit a new civic issue with photos and location</p>
          </div>
          <div 
            className="action-card"
            onClick={() => navigate('/citizen/track')}
          >
            <div className="action-icon">🔍</div>
            <h3>Track Issues</h3>
            <p>Monitor the status of your reported issues</p>
          </div>
          <div 
            className="action-card"
            onClick={() => navigate('/citizen/nearby')}
          >
            <div className="action-icon">🗺</div>
            <h3>Nearby Issues</h3>
            <p>View civic issues reported in your area</p>
          </div>
          <div 
            className="action-card"
            onClick={() => navigate('/citizen/help')}
          >
            <div className="action-icon">💬</div>
            <h3>AI Assistant</h3>
            <p>Chat with our AI bot for instant help</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CitizenDashboard;