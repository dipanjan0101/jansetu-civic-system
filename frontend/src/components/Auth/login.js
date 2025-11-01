import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Mail, Lock, LogIn, MapPin } from 'lucide-react';
import toast from 'react-hot-toast';
import './Login.css';

const Login = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const data = await login(formData.email, formData.password);
      toast.success('Login successful!');
      
      if (data.user.role === 'admin') {
        navigate('/admin');
      } else {
        navigate('/dashboard');
      }
    } catch (error) {
      toast.error(error.error || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  // Quick login buttons for demo
  const quickLogin = (role) => {
    if (role === 'citizen') {
      setFormData({
        email: 'citizen@jansetu.com',
        password: 'password123'
      });
    } else {
      setFormData({
        email: 'admin@jansetu.com',
        password: 'admin123'
      });
    }
  };

  return (
    <div className="login-container">
      <div className="login-background">
        <div className="gradient-blob blob-1"></div>
        <div className="gradient-blob blob-2"></div>
        <div className="gradient-blob blob-3"></div>
      </div>

      <div className="login-content">
        <div className="login-card">
          <div className="login-header">
            <div className="logo-container">
              <div className="logo-icon">
                <MapPin size={40} />
              </div>
            </div>
            <h1 className="login-title">Welcome to JanSetu</h1>
            <p className="login-subtitle">Empowering Citizens, Building Communities</p>
          </div>

          <form onSubmit={handleSubmit} className="login-form">
            <div className="form-group">
              <label className="form-label">
                <Mail size={16} />
                Email Address
              </label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                className="form-control"
                placeholder="Enter your email"
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">
                <Lock size={16} />
                Password
              </label>
              <input
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                className="form-control"
                placeholder="Enter your password"
                required
              />
            </div>

            <button type="submit" className="btn btn-login" disabled={loading}>
              <LogIn size={18} />
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          <div className="demo-section">
            <p className="demo-text">Quick Demo Login:</p>
            <div className="demo-buttons">
              <button 
                onClick={() => quickLogin('citizen')} 
                className="btn-demo btn-demo-citizen"
              >
                Citizen Demo
              </button>
              <button 
                onClick={() => quickLogin('admin')} 
                className="btn-demo btn-demo-admin"
              >
                Admin Demo
              </button>
            </div>
          </div>

          <div className="login-footer">
            <p>
              Don't have an account?{' '}
              <Link to="/register" className="link-primary">
                Register here
              </Link>
            </p>
          </div>
        </div>

        <div className="features-section">
          <div className="feature-item">
            <div className="feature-icon">📍</div>
            <div className="feature-content">
              <h3>Quick Reporting</h3>
              <p>Report civic issues with photos and location</p>
            </div>
          </div>
          <div className="feature-item">
            <div className="feature-icon">🤖</div>
            <div className="feature-content">
              <h3>AI Powered</h3>
              <p>Automatic categorization and routing</p>
            </div>
          </div>
          <div className="feature-item">
            <div className="feature-icon">📊</div>
            <div className="feature-content">
              <h3>Real-time Tracking</h3>
              <p>Track your issues from report to resolution</p>