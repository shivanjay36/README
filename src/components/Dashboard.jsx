import React from 'react';
import './Dashboard.css';

function Dashboard({ predictions, floats, onNavigate, onOpenChat }) {
  const stats = {
    totalFloats: floats.length,
    avgQuality: predictions.length > 0 
      ? (predictions.reduce((sum, p) => sum + (p.fish_quality || 0), 0) / predictions.length).toFixed(1)
      : '0',
    avgQuantity: predictions.length > 0
      ? (predictions.reduce((sum, p) => sum + (p.fish_quantity || 0), 0) / predictions.length).toFixed(1)
      : '0',
    highQualityZones: predictions.filter(p => p.fish_quality > 70).length
  };

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h1>🌊 Ocean Intelligence Dashboard</h1>
        <p>Fish Quality & Quantity Prediction System</p>
      </div>

      <div className="dashboard-stats">
        <div className="stat-card">
          <div className="stat-icon">🌊</div>
          <div className="stat-info">
            <div className="stat-value">{stats.totalFloats}</div>
            <div className="stat-label">Total Floats</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">⭐</div>
          <div className="stat-info">
            <div className="stat-value">{stats.avgQuality}</div>
            <div className="stat-label">Avg Quality</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">🐟</div>
          <div className="stat-info">
            <div className="stat-value">{stats.avgQuantity}</div>
            <div className="stat-label">Avg Quantity</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">✅</div>
          <div className="stat-info">
            <div className="stat-value">{stats.highQualityZones}</div>
            <div className="stat-label">High Quality Zones</div>
          </div>
        </div>
      </div>

      <div className="dashboard-nav">
        <h2>Quick Navigation</h2>
        <div className="nav-grid">
          <div 
            className="nav-card" 
            onClick={() => onNavigate && onNavigate('map')}
            role="button"
            tabIndex={0}
            onKeyPress={(e) => e.key === 'Enter' && onNavigate && onNavigate('map')}
          >
            <div className="nav-icon">🗺️</div>
            <div className="nav-title">Map & Analytics</div>
            <div className="nav-desc">Interactive map with comprehensive analytics dashboard</div>
          </div>
          <div 
            className="nav-card"
            onClick={() => onOpenChat && onOpenChat()}
            role="button"
            tabIndex={0}
            onKeyPress={(e) => e.key === 'Enter' && onOpenChat && onOpenChat()}
          >
            <div className="nav-icon">💬</div>
            <div className="nav-title">Chat Assistant</div>
            <div className="nav-desc">Ask questions about ocean intelligence</div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;

