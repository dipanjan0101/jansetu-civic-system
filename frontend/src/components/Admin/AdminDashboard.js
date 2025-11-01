// ...existing code...
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './Admin.css';

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    inProgress: 0,
    resolved: 0,
    rejected: 0,
    todayReports: 0,
    avgResponseTime: '0h'
  });
  const [recentIssues, setRecentIssues] = useState([]);
  const [categoryStats, setCategoryStats] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const safePercent = (num, denom) => (denom ? ((num / denom) * 100).toFixed(1) : '0.0');

  const fetchDashboardData = async () => {
    try {
      const token = localStorage.getItem('token') || '';

      // Fetch overall statistics
      const statsRes = await fetch('http://localhost:5000/api/admin/stats', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!statsRes.ok) throw new Error('Failed to load stats');
      const statsData = await statsRes.json();
      setStats(statsData);

      // Fetch recent issues
      const issuesRes = await fetch('http://localhost:5000/api/admin/issues?limit=5&sort=newest', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!issuesRes.ok) throw new Error('Failed to load issues');
      const issuesData = await issuesRes.json();
      setRecentIssues(issuesData);

      // Fetch category statistics
      const categoryRes = await fetch('http://localhost:5000/api/admin/stats/categories', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!categoryRes.ok) throw new Error('Failed to load category stats');
      const categoryData = await categoryRes.json();
      setCategoryStats(categoryData);

      setLoading(false);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      Reported: '#fbbf24',
      Assigned: '#3b82f6',
      'In Progress': '#8b5cf6',
      Resolved: '#10b981',
      Rejected: '#ef4444'
    };
    return colors[status] || '#6b7280';
  };

  const getCategoryIcon = (category) => {
    const icons = {
      pothole: '🕳',
      garbage: '🗑',
      streetlight: '💡',
      water: '💧',
      drainage: '🚰',
      road: '🛣',
      traffic: '🚦',
      park: '🌳',
      other: '📋'
    };
    return icons[category] || '📋';
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Loading dashboard...</p>
      </div>
    );
  }

  const resolvedRate = stats.total ? safePercent(stats.resolved, stats.total) : '0.0';
  const rejectedRate = stats.total ? safePercent(stats.rejected, stats.total) : '0.0';

  return (
    <div className="admin-dashboard">
      {/* Header */}
      <div className="admin-header">
        <div>
          <h1>Admin Dashboard</h1>
          <p>Manage and monitor all civic issues</p>
        </div>
        <div className="header-actions">
          <button
            className="btn-view-analytics"
            onClick={() => navigate('/admin/analytics')}
          >
            📊 View Analytics
          </button>
          <button
            className="btn-view-heatmap"
            onClick={() => navigate('/admin/heatmap')}
          >
            🗺 View Heatmap
          </button>
        </div>
      </div>

      {/* Statistics Overview */}
      <div className="stats-overview">
        <div className="stat-card-admin total-admin">
          <div className="stat-header">
            <span className="stat-icon">📊</span>
            <span className="stat-label">Total Issues</span>
          </div>
          <div className="stat-value">{stats.total}</div>
          <div className="stat-footer">
            <span className="stat-trend positive">↑ {stats.todayReports} today</span>
          </div>
        </div>

        <div className="stat-card-admin pending-admin">
          <div className="stat-header">
            <span className="stat-icon">⏳</span>
            <span className="stat-label">Pending Review</span>
          </div>
          <div className="stat-value">{stats.pending}</div>
          <div className="stat-footer">
            <span className="stat-trend warning">Needs attention</span>
          </div>
        </div>

        <div className="stat-card-admin progress-admin">
          <div className="stat-header">
            <span className="stat-icon">🔧</span>
            <span className="stat-label">In Progress</span>
          </div>
          <div className="stat-value">{stats.inProgress}</div>
          <div className="stat-footer">
            <span className="stat-trend">Active work</span>
          </div>
        </div>

        <div className="stat-card-admin resolved-admin">
          <div className="stat-header">
            <span className="stat-icon">✅</span>
            <span className="stat-label">Resolved</span>
          </div>
          <div className="stat-value">{stats.resolved}</div>
          <div className="stat-footer">
            <span className="stat-trend positive">Success rate: {resolvedRate}%</span>
          </div>
        </div>

        <div className="stat-card-admin rejected-admin">
          <div className="stat-header">
            <span className="stat-icon">❌</span>
            <span className="stat-label">Rejected</span>
          </div>
          <div className="stat-value">{stats.rejected}</div>
          <div className="stat-footer">
            <span className="stat-trend">{rejectedRate}%</span>
          </div>
        </div>

        <div className="stat-card-admin response-admin">
          <div className="stat-header">
            <span className="stat-icon">⚡</span>
            <span className="stat-label">Avg Response Time</span>
          </div>
          <div className="stat-value">{stats.avgResponseTime}</div>
          <div className="stat-footer">
            <span className="stat-trend positive">Improved</span>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="admin-main-content">
        {/* Recent Issues */}
        <div className="content-panel recent-issues-panel">
          <div className="panel-header">
            <h2>Recent Issues</h2>
            <button
              className="btn-view-all"
              onClick={() => navigate('/admin/issues')}
            >
              View All →
            </button>
          </div>
          <div className="issues-table">
            <table>
              <thead>
                <tr>
                  <th>Issue</th>
                  <th>Category</th>
                  <th>Status</th>
                  <th>Priority</th>
                  <th>Date</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {recentIssues.map((issue) => (
                  <tr key={issue._id}>
                    <td>
                      <div className="issue-cell">
                        <div className="issue-thumbnail-small">
                          {issue.media?.[0] ? (
                            <img src={issue.media[0]} alt="Issue" />
                          ) : (
                            <span>{getCategoryIcon(issue.category)}</span>
                          )}
                        </div>
                        <div className="issue-info-cell">
                          <strong>{issue.title}</strong>
                          <small>{issue.location?.address ? `${issue.location.address.substring(0, 40)}...` : ''}</small>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className="category-badge">
                        {getCategoryIcon(issue.category)} {issue.category}
                      </span>
                    </td>
                    <td>
                      <span
                        className="status-badge-table"
                        style={{ backgroundColor: getStatusColor(issue.status) }}
                      >
                        {issue.status}
                      </span>
                    </td>
                    <td>
                      <span className={`priority-badge-table priority-${(issue.priority || '').toLowerCase()}`}>
                        {issue.priority}
                      </span>
                    </td>
                    <td>
                      <small>{issue.createdAt ? new Date(issue.createdAt).toLocaleDateString() : ''}</small>
                    </td>
                    <td>
                      <button
                        className="btn-action-small"
                        onClick={() => navigate(`/admin/issue/${issue._id}`)}
                      >
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Category Distribution */}
        <div className="content-panel category-panel">
          <div className="panel-header">
            <h2>Issues by Category</h2>
          </div>
          <div className="category-stats-list">
            {categoryStats.map((cat, index) => (
              <div key={index} className="category-stat-item">
                <div className="category-info">
                  <span className="category-icon-large">{getCategoryIcon(cat.category)}</span>
                  <div>
                    <strong>{cat.category}</strong>
                    <small>{cat.count} issues</small>
                  </div>
                </div>
                <div className="category-bar">
                  <div
                    className="category-bar-fill"
                    style={{
                      width: `${(cat.count / (stats.total || 1)) * 100}%`,
                      backgroundColor: getStatusColor('In Progress')
                    }}
                  ></div>
                </div>
                <span className="category-percentage">
                  {safePercent(cat.count, stats.total)}%
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="quick-actions-admin">
        <div className="action-card-admin" onClick={() => navigate('/admin/issues?status=pending')}>
          <div className="action-icon-admin">⏳</div>
          <div className="action-content">
            <h3>Review Pending</h3>
            <p>{stats.pending} issues waiting for review</p>
          </div>
        </div>
        <div className="action-card-admin" onClick={() => navigate('/admin/analytics')}>
          <div className="action-icon-admin">📈</div>
          <div className="action-content">
            <h3>View Analytics</h3>
            <p>Detailed insights and trends</p>
          </div>
        </div>
        <div className="action-card-admin" onClick={() => navigate('/admin/heatmap')}>
          <div className="action-icon-admin">🗺</div>
          <div className="action-content">
            <h3>Issue Heatmap</h3>
            <p>Geographic distribution</p>
          </div>
        </div>
        <div className="action-card-admin" onClick={() => navigate('/admin/announcements')}>
          <div className="action-icon-admin">📢</div>
          <div className="action-content">
            <h3>Announcements</h3>
            <p>Manage public notifications</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
// ...existing code...