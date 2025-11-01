import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './Admin.css';

const IssueManagement = () => {
  const navigate = useNavigate();
  const [issues, setIssues] = useState([]);
  const [filteredIssues, setFilteredIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedIssues, setSelectedIssues] = useState([]);
  const [filters, setFilters] = useState({
    status: 'all',
    category: 'all',
    priority: 'all',
    sortBy: 'newest'
  });
  const [searchQuery, setSearchQuery] = useState('');
  const [showActionModal, setShowActionModal] = useState(false);
  const [actionType, setActionType] = useState('');
  const [actionData, setActionData] = useState({
    status: '',
    department: '',
    message: '',
    rejectionReason: ''
  });

  useEffect(() => {
    fetchIssues();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    applyFilters();
  }, [filters, searchQuery, issues]);

  const fetchIssues = async () => {
    try {
      const token = localStorage.getItem('token') || '';
      const response = await fetch('http://localhost:5000/api/admin/issues', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!response.ok) throw new Error('Failed to fetch issues');
      const data = await response.json();
      setIssues(Array.isArray(data) ? data : []);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching issues:', error);
      setIssues([]);
      setLoading(false);
    }
  };

  const applyFilters = () => {
    let filtered = [...issues];

    if (filters.status !== 'all') {
      filtered = filtered.filter(issue => (issue.status || '').toString() === filters.status);
    }
    if (filters.category !== 'all') {
      filtered = filtered.filter(issue => (issue.category || '').toString() === filters.category);
    }
    if (filters.priority !== 'all') {
      filtered = filtered.filter(issue => (issue.priority || '').toString() === filters.priority);
    }
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      filtered = filtered.filter(issue =>
        (issue.title || '').toString().toLowerCase().includes(q) ||
        (issue.description || '').toString().toLowerCase().includes(q) ||
        (issue._id || '').toString().toLowerCase().includes(q)
      );
    }

    // Sorting
    switch (filters.sortBy) {
      case 'newest':
        filtered.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        break;
      case 'oldest':
        filtered.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
        break;
      case 'priority': {
        const priorityOrder = { high: 3, medium: 2, low: 1 };
        filtered.sort((a, b) => {
          const pa = priorityOrder[(a.priority || '').toLowerCase()] || 0;
          const pb = priorityOrder[(b.priority || '').toLowerCase()] || 0;
          return pb - pa;
        });
        break;
      }
      default:
        break;
    }

    setFilteredIssues(filtered);
  };

  const handleSelectIssue = (issueId) => {
    setSelectedIssues(prev => {
      if (prev.includes(issueId)) {
        return prev.filter(id => id !== issueId);
      } else {
        return [...prev, issueId];
      }
    });
  };

  const handleSelectAll = () => {
    if (selectedIssues.length === filteredIssues.length) {
      setSelectedIssues([]);
    } else {
      setSelectedIssues(filteredIssues.map(issue => issue._id));
    }
  };

  const openActionModal = (type) => {
    setActionType(type);
    setShowActionModal(true);
  };

  const handleBulkAction = async () => {
    if (selectedIssues.length === 0) {
      alert('Please select at least one issue');
      return;
    }

    try {
      const token = localStorage.getItem('token') || '';
      const response = await fetch('http://localhost:5000/api/admin/issues/bulk-action', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          issueIds: selectedIssues,
          action: actionType,
          data: actionData
        })
      });

      if (response.ok) {
        alert(`Successfully updated ${selectedIssues.length} issues`);
        setShowActionModal(false);
        setSelectedIssues([]);
        setActionData({ status: '', department: '', message: '', rejectionReason: '' });
        fetchIssues();
      } else {
        const err = await response.text();
        console.error('Bulk action failed:', err);
        alert('Failed to perform action');
      }
    } catch (error) {
      console.error('Error performing bulk action:', error);
      alert('Failed to perform action');
    }
  };

  const handleSingleAction = async (issueId, action, data) => {
    try {
      const token = localStorage.getItem('token') || '';
      const response = await fetch(`http://localhost:5000/api/admin/issues/${issueId}/action`, {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ action, ...data })
      });

      if (response.ok) {
        alert('Issue updated successfully');
        fetchIssues();
      } else {
        const err = await response.text();
        console.error('Single action failed:', err);
        alert('Failed to update issue');
      }
    } catch (error) {
      console.error('Error updating issue:', error);
      alert('Failed to update issue');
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
        <p>Loading issues...</p>
      </div>
    );
  }

  return (
    <div className="issue-management-container">
      {/* Header */}
      <div className="management-header">
        <div>
          <h1>Issue Management</h1>
          <p>Review, assign, and manage all reported civic issues</p>
        </div>
        <div className="header-stats">
          <span className="stat-item">Total: {issues.length}</span>
          <span className="stat-item">Selected: {selectedIssues.length}</span>
        </div>
      </div>

      {/* Filters and Search */}
      <div className="management-controls">
        <div className="search-section">
          <input
            type="text"
            placeholder="Search by title, description, or ID..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="search-input-admin"
          />
        </div>

        <div className="filter-section">
          <select
            value={filters.status}
            onChange={(e) => setFilters(prev => ({ ...prev, status: e.target.value }))}
            className="filter-select"
          >
            <option value="all">All Status</option>
            <option value="Reported">Reported</option>
            <option value="Assigned">Assigned</option>
            <option value="In Progress">In Progress</option>
            <option value="Resolved">Resolved</option>
            <option value="Rejected">Rejected</option>
          </select>

          <select
            value={filters.category}
            onChange={(e) => setFilters(prev => ({ ...prev, category: e.target.value }))}
            className="filter-select"
          >
            <option value="all">All Categories</option>
            <option value="pothole">Pothole</option>
            <option value="garbage">Garbage</option>
            <option value="streetlight">Streetlight</option>
            <option value="water">Water</option>
            <option value="drainage">Drainage</option>
            <option value="road">Road</option>
            <option value="traffic">Traffic</option>
            <option value="park">Park</option>
            <option value="other">Other</option>
          </select>

          <select
            value={filters.priority}
            onChange={(e) => setFilters(prev => ({ ...prev, priority: e.target.value }))}
            className="filter-select"
          >
            <option value="all">All Priorities</option>
            <option value="High">High</option>
            <option value="Medium">Medium</option>
            <option value="Low">Low</option>
          </select>

          <select
            value={filters.sortBy}
            onChange={(e) => setFilters(prev => ({ ...prev, sortBy: e.target.value }))}
            className="filter-select"
          >
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
            <option value="priority">By Priority</option>
          </select>
        </div>
      </div>

      {/* Bulk Actions */}
      {selectedIssues.length > 0 && (
        <div className="bulk-actions-bar">
          <span>{selectedIssues.length} issue(s) selected</span>
          <div className="bulk-action-buttons">
            <button onClick={() => openActionModal('assign')} className="bulk-btn assign">
              📋 Assign
            </button>
            <button onClick={() => openActionModal('progress')} className="bulk-btn progress">
              🔧 Mark In Progress
            </button>
            <button onClick={() => openActionModal('resolve')} className="bulk-btn resolve">
              ✅ Mark Resolved
            </button>
            <button onClick={() => openActionModal('reject')} className="bulk-btn reject">
              ❌ Reject
            </button>
          </div>
        </div>
      )}

      {/* Issues Table */}
      <div className="issues-table-container">
        <table className="issues-table-full">
          <thead>
            <tr>
              <th>
                <input
                  type="checkbox"
                  checked={selectedIssues.length === filteredIssues.length && filteredIssues.length > 0}
                  onChange={handleSelectAll}
                />
              </th>
              <th>Issue</th>
              <th>Category</th>
              <th>Status</th>
              <th>Priority</th>
              <th>Reporter</th>
              <th>Date</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredIssues.map(issue => (
              <tr key={issue._id} className={selectedIssues.includes(issue._id) ? 'selected-row' : ''}>
                <td>
                  <input
                    type="checkbox"
                    checked={selectedIssues.includes(issue._id)}
                    onChange={() => handleSelectIssue(issue._id)}
                  />
                </td>
                <td>
                  <div className="issue-cell-full">
                    <div className="issue-thumbnail-table">
                      {issue.media?.[0] ? (
                        <img src={issue.media[0]} alt="Issue" />
                      ) : (
                        <span className="no-image-icon">{getCategoryIcon(issue.category)}</span>
                      )}
                    </div>
                    <div className="issue-details-cell">
                      <strong>{issue.title}</strong>
                      <small>ID: {(issue._id || '').slice(-8).toUpperCase()}</small>
                      {issue.location?.address ? (
                        <small className="location-small">📍 {issue.location.address.substring(0, 50)}{issue.location.address.length > 50 ? '...' : ''}</small>
                      ) : null}
                    </div>
                  </div>
                </td>
                <td>
                  <span className="category-badge-table">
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
                  <div className="reporter-info">
                    <strong>{issue.reportedBy?.name || 'Unknown'}</strong>
                    <small>{issue.reportedBy?.email || ''}</small>
                  </div>
                </td>
                <td>
                  <small>{issue.createdAt ? new Date(issue.createdAt).toLocaleDateString() : ''}</small>
                  <br />
                  <small className="time-ago">{issue.createdAt ? getTimeAgo(issue.createdAt) : ''}</small>
                </td>
                <td>
                  <div className="action-buttons">
                    <button
                      className="action-btn-table view"
                      onClick={() => navigate(`/admin/issue/${issue._id}`)}
                      title="View Details"
                    >
                      👁
                    </button>
                    <button
                      className="action-btn-table approve"
                      onClick={() => handleSingleAction(issue._id, 'assign', { department: 'Municipal' })}
                      title="Assign"
                    >
                      ✓
                    </button>
                    <button
                      className="action-btn-table reject"
                      onClick={() => handleSingleAction(issue._id, 'reject', { rejectionReason: 'Invalid issue' })}
                      title="Reject"
                    >
                      ✗
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Action Modal */}
      {showActionModal && (
        <div className="modal-overlay" onClick={() => setShowActionModal(false)}>
          <div className="modal-content-admin" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{actionType.charAt(0).toUpperCase() + actionType.slice(1)} Issues</h2>
              <button className="modal-close-btn" onClick={() => setShowActionModal(false)}>×</button>
            </div>
            <div className="modal-body">
              {actionType === 'assign' && (
                <div className="form-group">
                  <label>Department</label>
                  <select
                    value={actionData.department}
                    onChange={(e) => setActionData(prev => ({ ...prev, department: e.target.value }))}
                    className="modal-input"
                  >
                    <option value="">Select Department</option>
                    <option value="Municipal">Municipal</option>
                    <option value="Water">Water Department</option>
                    <option value="Electricity">Electricity</option>
                    <option value="Roads">Roads & Transport</option>
                    <option value="Sanitation">Sanitation</option>
                  </select>
                </div>
              )}
              {actionType === 'reject' && (
                <div className="form-group">
                  <label>Rejection Reason</label>
                  <textarea
                    value={actionData.rejectionReason}
                    onChange={(e) => setActionData(prev => ({ ...prev, rejectionReason: e.target.value }))}
                    className="modal-textarea"
                    placeholder="Provide reason for rejection..."
                    rows="4"
                  />
                </div>
              )}
              <div className="form-group">
                <label>Additional Message (Optional)</label>
                <textarea
                  value={actionData.message}
                  onChange={(e) => setActionData(prev => ({ ...prev, message: e.target.value }))}
                  className="modal-textarea"
                  placeholder="Add a message for the reporter..."
                  rows="3"
                />
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn-modal-cancel" onClick={() => setShowActionModal(false)}>
                Cancel
              </button>
              <button className="btn-modal-submit" onClick={handleBulkAction}>
                Confirm Action
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// Helper function
function getTimeAgo(date) {
  const seconds = Math.floor((new Date() - new Date(date)) / 1000);
  const intervals = {
    year: 31536000,
    month: 2592000,
    week: 604800,
    day: 86400,
    hour: 3600,
    minute: 60
  };

  for (const [unit, secondsInUnit] of Object.entries(intervals)) {
    const interval = Math.floor(seconds / secondsInUnit);
    if (interval >= 1) {
      return `${interval} ${unit}${interval > 1 ? 's' : ''} ago`;
    }
  }
  return 'Just now';
}

export default IssueManagement;