// ...existing code...
import React, { useState, useEffect, useRef } from 'react';
import './Admin.css';

const Heatmap = () => {
  const mapRef = useRef(null);
  const [map, setMap] = useState(null);
  const [heatmapLayer, setHeatmapLayer] = useState(null);
  const [issues, setIssues] = useState([]);
  const [filters, setFilters] = useState({
    category: 'all',
    status: 'all',
    priority: 'all',
    timeRange: '30days'
  });
  const [stats, setStats] = useState({
    hotspots: [],
    totalIssues: 0,
    criticalAreas: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    initializeMap();
    fetchHeatmapData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (map && issues.length > 0) {
      updateHeatmap();
    }
  }, [filters, issues, map]);

  const initializeMap = () => {
    // Initialize Google Maps (you'll need to add Google Maps API)
    // For now, we'll create a placeholder
    const mockMap = {
      center: { lat: 22.5726, lng: 88.3639 }, // Kolkata coordinates
      zoom: 12
    };
    setMap(mockMap);
  };

  const fetchHeatmapData = async () => {
    try {
      const token = localStorage.getItem('token') || '';
      const queryParams = new URLSearchParams(filters).toString();
      const response = await fetch(`http://localhost:5000/api/admin/heatmap?${queryParams}`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch heatmap data: ${response.status}`);
      }

      const data = await response.json();

      setIssues(Array.isArray(data.issues) ? data.issues : []);
      setStats({
        hotspots: Array.isArray(data.hotspots) ? data.hotspots : [],
        totalIssues: (data.issues || []).length,
        criticalAreas: data.criticalAreas || 0
      });
      setLoading(false);
    } catch (error) {
      console.error('Error fetching heatmap data:', error);
      setLoading(false);
    }
  };

  const updateHeatmap = () => {
    // Filter issues based on current filters
    const filteredIssues = issues.filter(issue => {
      if (filters.category !== 'all' && issue.category !== filters.category) return false;
      if (filters.status !== 'all' && issue.status !== filters.status) return false;
      if (filters.priority !== 'all' && issue.priority !== filters.priority) return false;
      return true;
    });

    // Update heatmap visualization
    console.log('Updating heatmap with', filteredIssues.length, 'issues');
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
        <p>Loading heatmap...</p>
      </div>
    );
  }

  return (
    <div className="heatmap-container">
      {/* Header */}
      <div className="heatmap-header">
        <div>
          <h1>🗺 Issue Heatmap</h1>
          <p>Geographic distribution of civic issues</p>
        </div>
        <div className="heatmap-stats-mini">
          <div className="stat-mini">
            <span className="stat-value-mini">{stats.totalIssues}</span>
            <span className="stat-label-mini">Total Issues</span>
          </div>
          <div className="stat-mini">
            <span className="stat-value-mini">{stats.criticalAreas}</span>
            <span className="stat-label-mini">Hotspots</span>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="heatmap-main">
        {/* Sidebar Controls */}
        <div className="heatmap-sidebar">
          <div className="sidebar-section">
            <h3>🎛 Filters</h3>

            <div className="filter-group-heatmap">
              <label>Time Range</label>
              <select
                value={filters.timeRange}
                onChange={(e) => setFilters(prev => ({ ...prev, timeRange: e.target.value }))}
                className="filter-select-heatmap"
              >
                <option value="7days">Last 7 Days</option>
                <option value="30days">Last 30 Days</option>
                <option value="90days">Last 90 Days</option>
                <option value="1year">Last Year</option>
                <option value="all">All Time</option>
              </select>
            </div>

            <div className="filter-group-heatmap">
              <label>Category</label>
              <select
                value={filters.category}
                onChange={(e) => setFilters(prev => ({ ...prev, category: e.target.value }))}
                className="filter-select-heatmap"
              >
                <option value="all">All Categories</option>
                <option value="pothole">🕳 Pothole</option>
                <option value="garbage">🗑 Garbage</option>
                <option value="streetlight">💡 Streetlight</option>
                <option value="water">💧 Water</option>
                <option value="drainage">🚰 Drainage</option>
                <option value="road">🛣 Road</option>
                <option value="traffic">🚦 Traffic</option>
                <option value="park">🌳 Park</option>
                <option value="other">📋 Other</option>
              </select>
            </div>

            <div className="filter-group-heatmap">
              <label>Status</label>
              <select
                value={filters.status}
                onChange={(e) => setFilters(prev => ({ ...prev, status: e.target.value }))}
                className="filter-select-heatmap"
              >
                <option value="all">All Status</option>
                <option value="Reported">Reported</option>
                <option value="Assigned">Assigned</option>
                <option value="In Progress">In Progress</option>
                <option value="Resolved">Resolved</option>
              </select>
            </div>

            <div className="filter-group-heatmap">
              <label>Priority</label>
              <select
                value={filters.priority}
                onChange={(e) => setFilters(prev => ({ ...prev, priority: e.target.value }))}
                className="filter-select-heatmap"
              >
                <option value="all">All Priorities</option>
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </select>
            </div>

            <button className="btn-refresh-heatmap" onClick={fetchHeatmapData}>
              🔄 Refresh Data
            </button>
          </div>

          {/* Hotspots */}
          <div className="sidebar-section">
            <h3>🔥 Top Hotspots</h3>
            <div className="hotspots-list">
              {stats.hotspots.slice(0, 5).map((hotspot, index) => (
                <div key={index} className="hotspot-item">
                  <div className="hotspot-rank">#{index + 1}</div>
                  <div className="hotspot-details">
                    <strong>{hotspot.area}</strong>
                    <span className="hotspot-count">{hotspot.count} issues</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Legend */}
          <div className="sidebar-section">
            <h3>📊 Legend</h3>
            <div className="legend-items">
              <div className="legend-item-heatmap">
                <div className="legend-color" style={{ backgroundColor: '#ef4444' }}></div>
                <span>High Density (10+ issues)</span>
              </div>
              <div className="legend-item-heatmap">
                <div className="legend-color" style={{ backgroundColor: '#f59e0b' }}></div>
                <span>Medium Density (5-9 issues)</span>
              </div>
              <div className="legend-item-heatmap">
                <div className="legend-color" style={{ backgroundColor: '#fbbf24' }}></div>
                <span>Low Density (1-4 issues)</span>
              </div>
              <div className="legend-item-heatmap">
                <div className="legend-color" style={{ backgroundColor: '#10b981' }}></div>
                <span>Resolved Areas</span>
              </div>
            </div>
          </div>
        </div>

        {/* Map Container */}
        <div className="heatmap-map-container">
          <div ref={mapRef} className="heatmap-map">
            {/* Placeholder Map Visualization */}
            <div className="map-placeholder">
              <div className="map-overlay">
                <h2>🗺 Interactive Heatmap</h2>
                <p>Geographic visualization of reported issues</p>
                <div className="map-stats">
                  <div className="map-stat">
                    <span className="map-stat-icon">📍</span>
                    <span className="map-stat-text">{stats.totalIssues} Issues Plotted</span>
                  </div>
                  <div className="map-stat">
                    <span className="map-stat-icon">🔥</span>
                    <span className="map-stat-text">{stats.criticalAreas} Hotspots Identified</span>
                  </div>
                </div>

                {/* Simulated Heatmap Grid */}
                <div className="heatmap-grid">
                  {Array.from({ length: 50 }).map((_, i) => {
                    const intensity = Math.random();
                    const color = intensity > 0.7 ? '#ef4444' :
                                  intensity > 0.5 ? '#f59e0b' :
                                  intensity > 0.3 ? '#fbbf24' : '#10b981';
                    const opacity = 0.3 + (intensity * 0.7);

                    return (
                      <div
                        key={i}
                        className="heatmap-cell"
                        style={{
                          backgroundColor: color,
                          opacity: opacity,
                          gridColumn: (i % 10) + 1,
                          gridRow: Math.floor(i / 10) + 1
                        }}
                        title={`${Math.floor(intensity * 15)} issues`}
                      />
                    );
                  })}
                </div>

                {/* Map Markers */}
                <div className="map-markers">
                  {issues.slice(0, 20).map((issue, index) => (
                    <div
                      key={issue._id || index}
                      className="map-marker"
                      style={{
                        left: `${20 + (index % 6) * 13}%`,
                        top: `${25 + Math.floor(index / 6) * 15}%`,
                      }}
                      title={issue.title}
                    >
                      <span className="marker-icon">{getCategoryIcon(issue.category)}</span>
                      <div className="marker-popup">
                        <strong>{issue.title}</strong>
                        <p>{issue.category}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Map Controls */}
          <div className="map-controls">
            <button className="map-control-btn" title="Zoom In">➕</button>
            <button className="map-control-btn" title="Zoom Out">➖</button>
            <button className="map-control-btn" title="Reset View">🎯</button>
            <button className="map-control-btn" title="Toggle Heatmap">🌡</button>
          </div>
        </div>
      </div>

      {/* Bottom Statistics */}
      <div className="heatmap-bottom-stats">
        <div className="bottom-stat-card">
          <div className="stat-icon-large">🕳</div>
          <div className="stat-content-large">
            <h4>Most Reported</h4>
            <p>Potholes - 45% of all issues</p>
          </div>
        </div>
        <div className="bottom-stat-card">
          <div className="stat-icon-large">📍</div>
          <div className="stat-content-large">
            <h4>Critical Zone</h4>
            <p>Downtown Area - 87 active issues</p>
          </div>
        </div>
        <div className="bottom-stat-card">
          <div className="stat-icon-large">⏱</div>
          <div className="stat-content-large">
            <h4>Fastest Resolution</h4>
            <p>Streetlights - Avg 8.5 hours</p>
          </div>
        </div>
        <div className="bottom-stat-card">
          <div className="stat-icon-large">📈</div>
          <div className="stat-content-large">
            <h4>Trend</h4>
            <p>↓ 15% decrease this month</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Heatmap;
// ...existing code...