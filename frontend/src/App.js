import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { useAuth } from './context/AuthContext';

// Auth Components
import Login from './components/Auth/Login';
import Register from './components/Auth/Register';

// Citizen Components
import CitizenDashboard from './components/Citizen/CitizenDashboard';
import ReportIssue from './components/Citizen/ReportIssue';
import TrackIssues from './components/Citizen/TrackIssues';
import IssueDetails from './components/Citizen/IssueDetails';

// Admin Components
import AdminDashboard from './components/Admin/AdminDashboard';
import IssueManagement from './components/Admin/IssueManagement';
import Analytics from './components/Admin/Analytics';
import Heatmap from './components/Admin/Heatmap';

// Shared Components
import Navbar from './components/Shared/Navbar';
import Chatbot from './components/Shared/Chatbot';

function App() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="spinner"></div>
        <p>Loading JanSetu...</p>
      </div>
    );
  }

  return (
    <Router>
      <div className="app">
        <Toaster position="top-right" />
        
        {user && <Navbar />}
        
        <Routes>
          {/* Public Routes */}
          <Route path="/login" element={!user ? <Login /> : <Navigate to={user.role === 'admin' ? '/admin' : '/dashboard'} />} />
          <Route path="/register" element={!user ? <Register /> : <Navigate to="/dashboard" />} />
          
          {/* Citizen Routes */}
          <Route path="/dashboard" element={user && user.role === 'citizen' ? <CitizenDashboard /> : <Navigate to="/login" />} />
          <Route path="/report" element={user && user.role === 'citizen' ? <ReportIssue /> : <Navigate to="/login" />} />
          <Route path="/track" element={user && user.role === 'citizen' ? <TrackIssues /> : <Navigate to="/login" />} />
          <Route path="/issue/:id" element={user ? <IssueDetails /> : <Navigate to="/login" />} />
          
          {/* Admin Routes */}
          <Route path="/admin" element={user && user.role === 'admin' ? <AdminDashboard /> : <Navigate to="/login" />} />
          <Route path="/admin/issues" element={user && user.role === 'admin' ? <IssueManagement /> : <Navigate to="/login" />} />
          <Route path="/admin/analytics" element={user && user.role === 'admin' ? <Analytics /> : <Navigate to="/login" />} />
          <Route path="/admin/heatmap" element={user && user.role === 'admin' ? <Heatmap /> : <Navigate to="/login" />} />
          
          {/* Default Route */}
          <Route path="/" element={<Navigate to={user ? (user.role === 'admin' ? '/admin' : '/dashboard') : '/login'} />} />
        </Routes>
        
        {user && <Chatbot />}
      </div>
    </Router>
  );
}

export default App;