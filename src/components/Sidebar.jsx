import React from 'react';
import QuantityDisplay from './QuantityDisplay';
import './Sidebar.css';

function Sidebar({ float, prediction, onClose }) {
  if (!float) return null;

  return (
    <div className="sidebar">
      <div className="sidebar-header">
        <h2>Float {float.id}</h2>
        <button className="close-btn" onClick={onClose}>×</button>
      </div>

      <div className="sidebar-content">
        <section className="parameters-section">
          <h3>Ocean Parameters</h3>
          <table className="params-table">
            <tbody>
              <tr>
                <td><strong>Temperature:</strong></td>
                <td>{float.temperature}°C</td>
              </tr>
              <tr>
                <td><strong>Salinity:</strong></td>
                <td>{float.salinity} PSU</td>
              </tr>
              <tr>
                <td><strong>Oxygen:</strong></td>
                <td>{float.oxygen} mg/L</td>
              </tr>
              <tr>
                <td><strong>Nitrate:</strong></td>
                <td>{float.nitrate} mg/L</td>
              </tr>
              <tr>
                <td><strong>Phosphate:</strong></td>
                <td>{float.phosphate} mg/L</td>
              </tr>
              <tr>
                <td><strong>Chlorophyll:</strong></td>
                <td>{float.chlorophyll} mg/L</td>
              </tr>
              <tr>
                <td><strong>Depth:</strong></td>
                <td>{float.depth} m</td>
              </tr>
              <tr>
                <td><strong>Location:</strong></td>
                <td>{float.lat.toFixed(2)}, {float.lon.toFixed(2)}</td>
              </tr>
            </tbody>
          </table>
        </section>

        {prediction && (
          <section className="predictions-section">
            <h3>Predictions</h3>
            <div className="prediction-cards">
              <div className="prediction-card quality-card">
                <div className="prediction-label">Fish Quality</div>
                <div className="prediction-value quality">
                  {prediction.fish_quality.toFixed(1)}
                </div>
                <div className="prediction-range">/ 100</div>
                <div className="quality-indicator">
                  {prediction.fish_quality > 70 ? '🟢 Excellent' : 
                   prediction.fish_quality >= 40 ? '🟡 Moderate' : '🔴 Poor'}
                </div>
              </div>
            </div>
            <QuantityDisplay quantity={prediction.fish_quantity} />
          </section>
        )}
      </div>
    </div>
  );
}

export default Sidebar;

