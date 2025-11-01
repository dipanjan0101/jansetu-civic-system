import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Filter, Search, Clock, MapPin, TrendingUp, Eye } from 'lucide-react';
import { issuesAPI } from '../../services/api';
import toast from 'react-hot-toast';
import './Citizen.css';

const TrackIssues = () => {
  const navigate = useNavigate();
  const [issues, setIssues] = useState([]);
  const [filteredIssues, setFilteredIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterCategory, setFilterCategory] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  const categories = ['all', 'Pothole', 'Garbage', 'Streetlight', 'Water Leakage', 'Other'];
  const statuses = ['all', 'Reported', 'Assigned', 'In Progress', 'Resolved'];

  useEffect(() => {
    fetchIssues();
  }, []);

  useEffect(() => {
    filterIssues();
  }, [filterCategory, filterStatus, searchQuery, issues]);

  const fetchIssues = async () => {
    try {
      const data = await issuesAPI.getMyIssues();
      setIssues(data.issues);
      setFilteredIssues(data.issues);
    } catch (error) {
      toast.error('Failed to load issues');
    } finally {
      setLoading(false);
    }
  };

  const filterIssues = () => {
    let filtered = [...issues];

    if (filterCategory !== 'all') {
      filtered = filtered.filter(issue => issue.category === filterCategory);
    }

    if (filterStatus !== 'all') {
      filtered = filtered.filter(issue => issue.status === filterStatus);
    }

    if (searchQuery) {
      filtered = filtered.filter(issue =>
        issue.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        issue.description.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    setFilteredIssues(filtered);
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'Reported': return <Clock size={16} />;
      case 'Assigned': return <TrendingUp size={16} />;
      case 'In Progress': return <TrendingUp size={16} />;
      case 'Resolved': return <Eye size={16} />;
      default: return <Clock size={16} />;
    }
  };

  const getStatusProgress = (status) => {
    const progress = {
      'Reported': 25,
      'Assigned': 50,
      'In Progress': 75,
      'Resolved': 100
    };
    return progress[status] || 0;
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Loading your issues...</p>
      </div>
    );
  }

  return (
    <div className="track-issues-page">
      <div className="track-container">
        <div className="track-header">
          <div>
            <h1>Track Your Issues</h1>
            <p>Monitor the progress of all your reported issues</p>
          </div>
          <button onClick={() => navigate('/report')} className="btn btn-primary">
            Report New Issue
          </button>
        </div>

        {/* Filters */}
        <div className="filters-section">
          <div className="search-box">
            <Search size={20} />
            <input
              type="text"
              placeholder="Search issues..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="search-input"
            />
          </div>

          <div className="filter-group">
            <Filter size={20} />
            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className="filter-select"
            >
              {categories.map(cat => (
                <option key={cat} value={cat}>
                  {cat === 'all' ? 'All Categories' : cat}
                </option>
              ))}
            </select>

            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="filter-select"
            >
              {statuses.map(status => (
                <option key={status} value={status}>
                  {status === 'all' ? 'All Status' : status}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Results Count */}
        <div className="results-info">
          <p>
            Showing <strong>{filteredIssues.length}</strong> of <strong>{issues.length}</strong> issues
          </p>
        </div>

        {/* Issues List */}
        <div className="track-issues-list">
          {filteredIssues.length === 0 ? (
            <div className="empty-state">
              <Clock size={64} />
              <h3>No issues found</h3>
              <p>
                {issues.length === 0 
                  ? "You haven't reported any issues yet"
                  : "No issues match your filters"}
              </p>
              {issues.length === 0 && (
                <button onClick={() => navigate('/report')} className="btn btn-primary">
                  Report Your First Issue
                </button>
              )}
            </div>
          ) : (
            filteredIssues.map((issue) => (
              <div
                key={issue._id}
                className="track-issue-card"
                onClick={() => navigate(`/issue/${issue._id}`)}
              >
                <div className="track-issue-main">
                  {issue.images && issue.images.length > 0 && (
                    <div className="track-issue-image">
                      <img
                        src={`http://localhost:5000/uploads/${issue.images[0]}`}
                        alt={issue.title}
                      />
                    </div>
                  )}

                  <div className="track-issue-content">
                    <div className="track-issue-header">
                      <div>
                        <h3 className="track-issue-title">{issue.title}</h3>
                        <p className="track-issue-description">{issue.description}</p>
                      </div>
                      <span className={`badge badge-${issue.status.toLowerCase().replace(' ', '-')}`}>
                        {getStatusIcon(issue.status)}
                        {issue.status}
                      </span>
                    </div>

                    <div className="track-issue-meta">
                      <span className="meta-chip">
                        {issue.category}
                      </span>
                      <span className="meta-item">
                        <MapPin size={14} />
                        {issue.location?.address || 'Location unavailable'}
                      </span>
                      <span className="meta-item">
                        <Clock size={14} />
                        {new Date(issue.created_at).toLocaleDateString()}
                      </span>
                      {issue.upvotes > 0 && (
                        <span className="meta-item upvotes">
                          👍 {issue.upvotes} {issue.upvotes === 1 ? 'upvote' : 'upvotes'}
                        </span>
                      )}
                    </div>

                    {/* Progress Bar */}
                    <div className="progress-section">
                      <div className="progress-bar">
                        <div
                          className={`progress-fill progress-${issue.status.toLowerCase().replace(' ', '-')}`}
                          style={{ width: `${getStatusProgress(issue.status)}%` }}
                        />
                      </div>
                      <div className="progress-steps">
                        <div className={`step ${['Reported', 'Assigned', 'In Progress', 'Resolved'].includes(issue.status) ? 'active' : ''}`}>
                          <div className="step-dot"></div>
                          <span>Reported</span>
                        </div>
                        <div className={`step ${['Assigned', 'In Progress', 'Resolved'].includes(issue.status) ? 'active' : ''}`}>
                          <div className="step-dot"></div>
                          <span>Assigned</span>
                        </div>
                        <div className={`step ${['In Progress', 'Resolved'].includes(issue.status) ? 'active' : ''}`}>
                          <div className="step-dot"></div>
                          <span>In Progress</span>
                        </div>
                        <div className={`step ${issue.status === 'Resolved' ? 'active' : ''}`}>
                          <div className="step-dot"></div>
                          <span>Resolved</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default TrackIssues;