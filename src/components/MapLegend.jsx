import React from 'react';
import './MapLegend.css';

function MapLegend() {
  return (
    <div className="map-legend">
      <h4>Map Legend</h4>
      
      <div className="legend-section">
        <div className="legend-title">Quality Circles</div>
        <div className="legend-item">
          <div className="legend-color" style={{background: 'green'}}></div>
          <span>High Quality (&gt;70)</span>
        </div>
        <div className="legend-item">
          <div className="legend-color" style={{background: 'yellow'}}></div>
          <span>Moderate (40-70)</span>
        </div>
        <div className="legend-item">
          <div className="legend-color" style={{background: 'red'}}></div>
          <span>Low Quality (&lt;40)</span>
        </div>
      </div>

      <div className="legend-section">
        <div className="legend-title">Quantity Heatmap</div>
        <div className="heatmap-gradient">
          <span>Low</span>
          <div className="gradient-bar"></div>
          <span>High</span>
        </div>
      </div>
    </div>
  );
}

export default MapLegend;

