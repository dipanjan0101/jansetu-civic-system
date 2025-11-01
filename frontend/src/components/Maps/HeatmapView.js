import React, { useEffect, useState } from 'react';
import { MapContainer, TileLayer, CircleMarker, Popup } from 'react-leaflet';
import { analyticsAPI } from '../../services/api';
import toast from 'react-hot-toast';
import 'leaflet/dist/leaflet.css';
import './Maps.css';

const HeatmapView = () => {
  const [heatmapData, setHeatmapData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  const categories = ['all', 'Pothole', 'Garbage', 'Streetlight', 'Water Leakage', 'Other'];

  useEffect(() => {
    fetchHeatmapData();
  }, []);

  const fetchHeatmapData = async () => {
    try {
      const data = await analyticsAPI.getHeatmap();
      setHeatmapData(data.heatmap_data);
    } catch (error) {
      toast.error('Failed to load heatmap data');
    } finally {
      setLoading(false);
    }
  };

  const getFilteredData = () => {
    if (filter === 'all') return heatmapData;
    return heatmapData.filter(point => point.category === filter);
  };

  const getMarkerColor = (category) => {
    const colors = {
      'Pothole': '#ef4444',
      'Garbage': '#f59e0b',
      'Streetlight': '#3b82f6',
      'Water Leakage': '#06b6d4',
      'Other': '#6b7280'
    };
    return colors[category] || '#6b7280';
  };

  const getMarkerSize = (weight) => {
    return Math.min(Math.max(weight * 5, 10), 30);
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Loading heatmap...</p>
      </div>
    );
  }

  const filteredData = getFilteredData();
  const center = filteredData.length > 0 
    ? [filteredData[0].lat, filteredData[0].lng]
    : [22.5726, 88.3639]; // Kolkata coordinates

  return (
    <div className="heatmap-container">
      <div className="heatmap-controls">
        <h2>Civic Issues Heatmap</h2>
        <div className="heatmap-filter">
          <label>Filter by Category:</label>
          <select 
            value={filter} 
            onChange={(e) => setFilter(e.target.value)}
            className="filter-select"
          >
            {categories.map(cat => (
              <option key={cat} value={cat}>
                {cat === 'all' ? 'All Categories' : cat}
              </option>
            ))}
          </select>
        </div>
        <div className="heatmap-legend">
          <h3>Legend</h3>
          <div className="legend-items">
            <div className="legend-item">
              <span className="legend-dot" style={{ background: '#ef4444' }}></span>
              Pothole
            </div>
            <div className="legend-item">
              <span className="legend-dot" style={{ background: '#f59e0b' }}></span>
              Garbage
            </div>
            <div className="legend-item">
              <span className="legend-dot" style={{ background: '#3b82f6' }}></span>
              Streetlight
            </div>
            <div className="legend-item">
              <span className="legend-dot" style={{ background: '#06b6d4' }}></span>
              Water Leakage
            </div>
            <div className="legend-item">
              <span className="legend-dot" style={{ background: '#6b7280' }}></span>
              Other
            </div>
          </div>
        </div>
      </div>

      <div className="map-wrapper">
        <MapContainer
          center={center}
          zoom={12}
          style={{ height: '100%', width: '100%' }}
          scrollWheelZoom={true}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          {filteredData.map((point, index) => (
            <CircleMarker
              key={index}
              center={[point.lat, point.lng]}
              radius={getMarkerSize(point.weight)}
              pathOptions={{
                fillColor: getMarkerColor(point.category),
                fillOpacity: 0.6,
                color: getMarkerColor(point.category),
                weight: 2,
                opacity: 0.8
              }}
            >
              <Popup>
                <div className="map-popup">
                  <h4>{point.category}</h4>
                  <p><strong>Status:</strong> {point.status}</p>
                  <p><strong>Weight:</strong> {point.weight} reports</p>
                </div>
              </Popup>
            </CircleMarker>
          ))}
        </MapContainer>
      </div>

      <div className="heatmap-stats">
        <div className="stat-box">
          <span className="stat-value">{filteredData.length}</span>
          <span className="stat-label">Total Issues</span>
        </div>
        <div className="stat-box">
          <span className="stat-value">
            {filteredData.filter(p => p.status === 'Resolved').length}
          </span>
          <span className="stat-label">Resolved</span>
        </div>
        <div className="stat-box">
          <span className="stat-value">
            {filteredData.reduce((sum, p) => sum + p.weight, 0)}
          </span>
          <span className="stat-label">Total Reports</span>
        </div>
      </div>
    </div>
  );
};

export default HeatmapView;