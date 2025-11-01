import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { MapPin, Clock, User, ThumbsUp, MessageSquare, ArrowLeft, Send, Image as ImageIcon } from 'lucide-react';
import { issuesAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';
import './Citizen.css';

const IssueDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [issue, setIssue] = useState(null);
  const [loading, setLoading] = useState(true);
  const [comment, setComment] = useState('');
  const [submittingComment, setSubmittingComment] = useState(false);
  const [selectedImage, setSelectedImage] = useState(0);

  useEffect(() => {
    fetchIssue();
  }, [id]);

  const fetchIssue = async () => {
    try {
      const data = await issuesAPI.getById(id);
      setIssue(data.issue);
    } catch (error) {
      toast.error('Failed to load issue details');
      navigate('/track');
    } finally {
      setLoading(false);
    }
  };

  const handleUpvote = async () => {
    try {
      const data = await issuesAPI.upvote(id);
      setIssue(data.issue);
      toast.success(
        data.issue.upvoted_by.includes(user._id) 
          ? 'Upvoted successfully!' 
          : 'Upvote removed'
      );
    } catch (error) {
      toast.error('Failed to upvote');
    }
  };

  const handleCommentSubmit = async (e) => {
    e.preventDefault();
    if (!comment.trim()) return;

    setSubmittingComment(true);
    try {
      const data = await issuesAPI.addComment(id, comment);
      setIssue(data.issue);
      setComment('');
      toast.success('Comment added');
    } catch (error) {
      toast.error('Failed to add comment');
    } finally {
      setSubmittingComment(false);
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      'Reported': '#ef4444',
      'Assigned': '#f59e0b',
      'In Progress': '#3b82f6',
      'Resolved': '#10b981'
    };
    return colors[status] || '#6b7280';
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Loading issue details...</p>
      </div>
    );
  }

  if (!issue) {
    return null;
  }

  return (
    <div className="issue-details-page">
      <div className="details-container">
        <button onClick={() => navigate(-1)} className="back-button">
          <ArrowLeft size={20} />
          Back
        </button>

        <div className="details-grid">
          {/* Main Content */}
          <div className="details-main">
            {/* Images */}
            {issue.images && issue.images.length > 0 && (
              <div className="details-images">
                <div className="main-image">
                  <img
                    src={`http://localhost:5000/uploads/${issue.images[selectedImage]}`}
                    alt={issue.title}
                  />
                </div>
                {issue.images.length > 1 && (
                  <div className="image-thumbnails">
                    {issue.images.map((img, index) => (
                      <div
                        key={index}
                        className={`thumbnail ${selectedImage === index ? 'active' : ''}`}
                        onClick={() => setSelectedImage(index)}
                      >
                        <img src={`http://localhost:5000/uploads/${img}`} alt={`${issue.title} ${index + 1}`} />
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Issue Info */}
            <div className="details-card">
              <div className="details-header">
                <div>
                  <h1 className="details-title">{issue.title}</h1>
                  <div className="details-meta">
                    <span className="meta-item">
                      <User size={16} />
                      {issue.user_name}
                    </span>
                    <span className="meta-item">
                      <Clock size={16} />
                      {new Date(issue.created_at).toLocaleString()}
                    </span>
                  </div>
                </div>
                <span
                  className="status-badge-large"
                  style={{ background: getStatusColor(issue.status) }}
                >
                  {issue.status}
                </span>
              </div>

              <div className="details-section">
                <h3>Description</h3>
                <p className="details-description">{issue.description}</p>
              </div>

              <div className="details-section">
                <h3>Location</h3>
                <div className="location-info-detail">
                  <MapPin size={20} />
                  <div>
                    <p>{issue.location?.address || 'Address not available'}</p>
                    <span className="coordinates">
                      {issue.location?.coordinates[1].toFixed(4)}, {issue.location?.coordinates[0].toFixed(4)}
                    </span>
                  </div>
                </div>
              </div>

              <div className="details-actions">
                <button
                  onClick={handleUpvote}
                  className={`btn-upvote ${issue.upvoted_by?.includes(user._id) ? 'upvoted' : ''}`}
                >
                  <ThumbsUp size={20} />
                  <span>{issue.upvotes || 0}</span>
                  {issue.upvoted_by?.includes(user._id) ? 'Upvoted' : 'Upvote'}
                </button>
              </div>
            </div>

            {/* Status History */}
            {issue.status_history && issue.status_history.length > 0 && (
              <div className="details-card">
                <h3>Status History</h3>
                <div className="status-timeline">
                  {issue.status_history.map((history, index) => (
                    <div key={index} className="timeline-item">
                      <div
                        className="timeline-dot"
                        style={{ background: getStatusColor(history.status) }}
                      />
                      <div className="timeline-content">
                        <div className="timeline-header">
                          <span className="timeline-status">{history.status}</span>
                          <span className="timeline-date">
                            {new Date(history.timestamp).toLocaleString()}
                          </span>
                        </div>
                        {history.comment && (
                          <p className="timeline-comment">{history.comment}</p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Comments */}
            <div className="details-card">
              <h3>
                <MessageSquare size={20} />
                Comments ({issue.comments?.length || 0})
              </h3>

              <form onSubmit={handleCommentSubmit} className="comment-form">
                <textarea
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Add a comment..."
                  className="comment-input"
                  rows="3"
                />
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={submittingComment || !comment.trim()}
                >
                  <Send size={16} />
                  {submittingComment ? 'Posting...' : 'Post Comment'}
                </button>
              </form>

              <div className="comments-list">
                {issue.comments && issue.comments.length > 0 ? (
                  issue.comments.map((comm, index) => (
                    <div key={index} className="comment-item">
                      <div className="comment-avatar">
                        <User size={24} />
                      </div>
                      <div className="comment-content">
                        <div className="comment-header">
                          <span className="comment-author">{comm.user_name}</span>
                          <span className="comment-date">
                            {new Date(comm.timestamp).toLocaleString()}
                          </span>
                        </div>
                        <p className="comment-text">{comm.comment}</p>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="no-comments">No comments yet. Be the first to comment!</p>
                )}
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="details-sidebar">
            <div className="sidebar-card">
              <h3>Issue Details</h3>
              <div className="detail-item">
                <span className="detail-label">Category</span>
                <span className="detail-value category-badge">{issue.category}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Priority</span>
                <span className={`detail-value priority-${issue.priority?.toLowerCase() || 'medium'}`}>
                  {issue.priority || 'Medium'}
                </span>
              </div>
              {issue.department && (
                <div className="detail-item">
                  <span className="detail-label">Department</span>
                  <span className="detail-value">{issue.department}</span>
                </div>
              )}
              {issue.assigned_to && (
                <div className="detail-item">
                  <span className="detail-label">Assigned To</span>
                  <span className="detail-value">{issue.assigned_to}</span>
                </div>
              )}
              {issue.ai_confidence && (
                <div className="detail-item">
                  <span className="detail-label">AI Confidence</span>
                  <span className="detail-value">
                    {(issue.ai_confidence * 100).toFixed(1)}%
                  </span>
                </div>
              )}
            </div>

            {issue.verification_count > 0 && (
              <div className="sidebar-card">
                <h3>Community Verification</h3>
                <div className="verification-count">
                  <ThumbsUp size={24} />
                  <div>
                    <span className="verification-number">{issue.verification_count}</span>
                    <span className="verification-label">people verified this issue</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default IssueDetails;