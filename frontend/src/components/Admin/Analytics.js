// ...existing code...
import React, { useState, useEffect } from 'react';
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import './Admin.css';

const Analytics = () => {
  const [timeRange, setTimeRange] = useState('7days');
  const [analyticsData, setAnalyticsData] = useState({
    trendsData: [],
    categoryData: [],
    statusData: [],
    performanceMetrics: {},
    resolutionTimes: []
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAnalytics();
  }, [timeRange]);

  const fetchAnalytics = async () => {
    try {
      const token = localStorage.getItem('token') || '';
      const response = await fetch(`http://localhost:5000/api/admin/analytics?range=${timeRange}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!response.ok) throw new Error('Failed to fetch analytics');
      const data = await response.json();
      setAnalyticsData({
        trendsData: Array.isArray(data.trendsData) ? data.trendsData : [],
        categoryData: Array.isArray(data.categoryData) ? data.categoryData : [],
        statusData: Array.isArray(data.statusData) ? data.statusData : [],
        performanceMetrics: data.performanceMetrics || {},
        resolutionTimes: Array.isArray(data.resolutionTimes) ? data.resolutionTimes : []
      });
      setLoading(false);
    } catch (error) {
      console.error('Error fetching analytics:', error);
      setLoading(false);
    }
  };

  const COLORS = ['#667eea', '#764ba2', '#f093fb', '#4facfe', '#43e97b', '#fa709a', '#fee140', '#30cfd0'];

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Loading analytics...</p>
      </div>
    );
  }

  return (
    <div className="analytics-container">
      {/* Header */}
      <div className="analytics-header">
        <div>
          <h1>📊 Analytics Dashboard</h1>
          <p>Comprehensive insights and data visualization</p>
        </div>
        <div className="time-range-selector">
          <button
            className={`range-btn ${timeRange === '7days' ? 'active' : ''}`}
            onClick={() => setTimeRange('7days')}
          >
            7 Days
          </button>
          <button
            className={`range-btn ${timeRange === '30days' ? 'active' : ''}`}
            onClick={() => setTimeRange('30days')}
          >
            30 Days
          </button>
          <button
            className={`range-btn ${timeRange === '90days' ? 'active' : ''}`}
            onClick={() => setTimeRange('90days')}
          >
            90 Days
          </button>
          <button
            className={`range-btn ${timeRange === '1year' ? 'active' : ''}`}
            onClick={() => setTimeRange('1year')}
          >
            1 Year
          </button>
        </div>
      </div>

      {/* Key Performance Metrics */}
      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-icon">📈</div>
          <div className="kpi-content">
            <span className="kpi-label">Total Reports</span>
            <span className="kpi-value">{analyticsData.performanceMetrics.totalReports || 0}</span>
            <span className="kpi-trend positive">↑ 12.5% vs last period</span>
          </div>
        </div>
        <div className="kpi-card">
          <div className="kpi-icon">⚡</div>
          <div className="kpi-content">
            <span className="kpi-label">Avg Resolution Time</span>
            <span className="kpi-value">{analyticsData.performanceMetrics.avgResolutionTime || '0h'}</span>
            <span className="kpi-trend positive">↓ 8.3% vs last period</span>
          </div>
        </div>
        <div className="kpi-card">
          <div className="kpi-icon">✅</div>
          <div className="kpi-content">
            <span className="kpi-label">Resolution Rate</span>
            <span className="kpi-value">{analyticsData.performanceMetrics.resolutionRate || '0'}%</span>
            <span className="kpi-trend positive">↑ 5.2% vs last period</span>
          </div>
        </div>
        <div className="kpi-card">
          <div className="kpi-icon">👥</div>
          <div className="kpi-content">
            <span className="kpi-label">Active Users</span>
            <span className="kpi-value">{analyticsData.performanceMetrics.activeUsers || 0}</span>
            <span className="kpi-trend">+234 new this month</span>
          </div>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="charts-grid">
        {/* Issue Trends Over Time */}
        <div className="chart-card full-width">
          <div className="chart-header">
            <h3>📈 Issue Trends Over Time</h3>
            <div className="chart-legend">
              <span className="legend-item">
                <span className="legend-dot" style={{ backgroundColor: '#667eea' }}></span>
                Reported
              </span>
              <span className="legend-item">
                <span className="legend-dot" style={{ backgroundColor: '#10b981' }}></span>
                Resolved
              </span>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={analyticsData.trendsData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="date" stroke="#6b7280" />
              <YAxis stroke="#6b7280" />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#fff',
                  border: '1px solid #e5e7eb',
                  borderRadius: '8px'
                }}
              />
              <Legend />
              <Line type="monotone" dataKey="reported" stroke="#667eea" strokeWidth={3} dot={{ fill: '#667eea', r: 5 }} />
              <Line type="monotone" dataKey="resolved" stroke="#10b981" strokeWidth={3} dot={{ fill: '#10b981', r: 5 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Category Distribution */}
        <div className="chart-card">
          <div className="chart-header">
            <h3>🏷 Issues by Category</h3>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={analyticsData.categoryData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                outerRadius={100}
                fill="#8884d8"
                dataKey="value"
              >
                {analyticsData.categoryData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Status Distribution */}
        <div className="chart-card">
          <div className="chart-header">
            <h3>📊 Status Distribution</h3>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={analyticsData.statusData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="status" stroke="#6b7280" />
              <YAxis stroke="#6b7280" />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#fff',
                  border: '1px solid #e5e7eb',
                  borderRadius: '8px'
                }}
              />
              <Bar dataKey="count" fill="#667eea" radius={[8, 8, 0, 0]}>
                {analyticsData.statusData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Resolution Time Analysis */}
        <div className="chart-card full-width">
          <div className="chart-header">
            <h3>⏱ Average Resolution Time by Category</h3>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={analyticsData.resolutionTimes} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis type="number" stroke="#6b7280" />
              <YAxis dataKey="category" type="category" stroke="#6b7280" width={100} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#fff',
                  border: '1px solid #e5e7eb',
                  borderRadius: '8px'
                }}
              />
              <Bar dataKey="hours" fill="#8b5cf6" radius={[0, 8, 8, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Detailed Statistics Table */}
      <div className="stats-table-card">
        <div className="chart-header">
          <h3>📋 Detailed Statistics</h3>
        </div>
        <table className="stats-table">
          <thead>
            <tr>
              <th>Category</th>
              <th>Total Issues</th>
              <th>Resolved</th>
              <th>In Progress</th>
              <th>Pending</th>
              <th>Avg Time</th>
              <th>Success Rate</th>
            </tr>
          </thead>
          <tbody>
            {analyticsData.categoryData.map((cat, index) => (
              <tr key={index}>
                <td><strong>{cat.name}</strong></td>
                <td>{cat.value}</td>
                <td><span className="badge-success">{cat.resolved || 0}</span></td>
                <td><span className="badge-progress">{cat.inProgress || 0}</span></td>
                <td><span className="badge-pending">{cat.pending || 0}</span></td>
                <td>{cat.avgTime || 'N/A'}</td>
                <td>
                  <div className="progress-bar-container">
                    <div
                      className="progress-bar-fill"
                      style={{ width: `${cat.successRate || 0}%` }}
                    ></div>
                    <span className="progress-text">{cat.successRate || 0}%</span>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Download Report */}
      <div className="export-section">
        <button className="btn-export">
          📥 Download Full Report (PDF)
        </button>
        <button className="btn-export">
          📊 Export Data (CSV)
        </button>
        <button className="btn-export">
          📧 Email Report
        </button>
      </div>
    </div>
  );
};

export default Analytics;
// ...existing code...