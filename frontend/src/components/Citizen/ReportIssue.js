import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Camera, MapPin, Upload, X, Send, Loader } from 'lucide-react';
import { issuesAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';
import './Citizen.css';

const ReportIssue = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: '',
    latitude: '',
    longitude: '',
    address: ''
  });
  const [images, setImages] = useState([]);
  const [previews, setPreviews] = useState([]);
  const [loading, setLoading] = useState(false);
  const [gettingLocation, setGettingLocation] = useState(false);

  const categories = ['Pothole', 'Garbage', 'Streetlight', 'Water Leakage', 'Other'];

  useEffect(() => {
    getCurrentLocation();
  }, []);

  const getCurrentLocation = () => {
    setGettingLocation(true);
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setFormData(prev => ({
            ...prev,
            latitude: position.coords.latitude.toString(),
            longitude: position.coords.longitude.toString()
          }));
          // Reverse geocoding (you can use Google Maps API here)
          setFormData(prev => ({
            ...prev,
            address: `${position.coords.latitude.toFixed(4)}, ${position.coords.longitude.toFixed(4)}`
          }));
          setGettingLocation(false);
        },
        (error) => {
          console.error('Error getting location:', error);
          toast.error('Could not get your location');
          setGettingLocation(false);
        }
      );
    } else {
      toast.error('Geolocation is not supported by your browser');
      setGettingLocation(false);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleImageChange = (e) => {
    const files = Array.from(e.target.files);
    
    if (images.length + files.length > 5) {
      toast.error('Maximum 5 images allowed');
      return;
    }

    setImages(prev => [...prev, ...files]);

    // Create previews
    files.forEach(file => {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviews(prev => [...prev, reader.result]);
      };
      reader.readAsDataURL(file);
    });
  };

  const removeImage = (index) => {
    setImages(prev => prev.filter((_, i) => i !== index));
    setPreviews(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.title || !formData.description) {
      toast.error('Please fill in all required fields');
      return;
    }

    if (!formData.latitude || !formData.longitude) {
      toast.error('Please enable location services');
      return;
    }

    setLoading(true);

    try {
      const submitData = new FormData();
      submitData.append('title', formData.title);
      submitData.append('description', formData.description);
      submitData.append('category', formData.category);
      submitData.append('latitude', formData.latitude);
      submitData.append('longitude', formData.longitude);
      submitData.append('address', formData.address);

      images.forEach((image) => {
        submitData.append('images', image);
      });

      await issuesAPI.create(submitData);
      toast.success('Issue reported successfully!');
      navigate('/track');
    } catch (error) {
      toast.error(error.error || 'Failed to report issue');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="report-issue-page">
      <div className="report-container">
        <div className="report-header">
          <h1>Report New Issue</h1>
          <p>Help us make your community better by reporting civic issues</p>
        </div>

        <form onSubmit={handleSubmit} className="report-form">
          <div className="form-card">
            <h2 className="form-section-title">Issue Details</h2>

            <div className="form-group">
              <label className="form-label required">Issue Title</label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleChange}
                className="form-control"
                placeholder="e.g., Large pothole on Main Street"
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label required">Description</label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                className="form-control"
                rows="5"
                placeholder="Describe the issue in detail..."
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Category (AI will suggest if not selected)</label>
              <select
                name="category"
                value={formData.category}
                onChange={handleChange}
                className="form-control"
              >
                <option value="">Let AI categorize</option>
                {categories.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
              <small className="form-hint">
                Leave empty for AI-powered categorization
              </small>
            </div>
          </div>

          <div className="form-card">
            <h2 className="form-section-title">Location</h2>

            <div className="location-section">
              <div className="location-info">
                <MapPin size={24} />
                <div>
                  <div className="location-coords">
                    {formData.latitude && formData.longitude ? (
                      <>
                        <span>Lat: {parseFloat(formData.latitude).toFixed(4)}</span>
                        <span>Lng: {parseFloat(formData.longitude).toFixed(4)}</span>
                      </>
                    ) : (
                      <span>Location not set</span>
                    )}
                  </div>
                  {formData.address && (
                    <div className="location-address">{formData.address}</div>
                  )}
                </div>
              </div>

              <button
                type="button"
                onClick={getCurrentLocation}
                className="btn btn-secondary"
                disabled={gettingLocation}
              >
                {gettingLocation ? (
                  <>
                    <Loader className="spin" size={18} />
                    Getting Location...
                  </>
                ) : (
                  <>
                    <MapPin size={18} />
                    Update Location
                  </>
                )}
              </button>
            </div>

            <div className="form-group">
              <label className="form-label">Address (Optional)</label>
              <input
                type="text"
                name="address"
                value={formData.address}
                onChange={handleChange}
                className="form-control"
                placeholder="Enter street address"
              />
            </div>
          </div>

          <div className="form-card">
            <h2 className="form-section-title">Upload Photos</h2>

            <div className="upload-section">
              <label className="upload-area">
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleImageChange}
                  className="file-input"
                />
                <div className="upload-content">
                  <Camera size={48} />
                  <p>Click to upload or drag and drop</p>
                  <span>Maximum 5 images (JPG, PNG)</span>
                </div>
              </label>

              {previews.length > 0 && (
                <div className="image-previews">
                  {previews.map((preview, index) => (
                    <div key={index} className="image-preview">
                      <img src={preview} alt={`Preview ${index + 1}`} />
                      <button
                        type="button"
                        onClick={() => removeImage(index)}
                        className="remove-image-btn"
                      >
                        <X size={16} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="form-actions">
            <button
              type="button"
              onClick={() => navigate('/dashboard')}
              className="btn btn-outline"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={loading}
            >
              {loading ? (
                <>
                  <Loader className="spin" size={18} />
                  Submitting...
                </>
              ) : (
                <>
                  <Send size={18} />
                  Report Issue
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ReportIssue;