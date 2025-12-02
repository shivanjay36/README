import React from 'react';
import './ModelPerformance.css';

function ModelPerformance({ performanceData }) {
  if (!performanceData) {
    return (
      <div className="model-performance">
        <h4>📊 Model Performance</h4>
        <p>Performance data not available</p>
      </div>
    );
  }

  return (
    <div className="model-performance">
      <h4>📊 Model Performance</h4>
      <div className="performance-grid">
        <div className="perf-card">
          <div className="perf-label">Quality Model</div>
          <div className="perf-metrics">
            <div className="metric">
              <span className="metric-label">R² Score:</span>
              <span className="metric-value">{performanceData.quality_score?.toFixed(3) || 'N/A'}</span>
            </div>
            {performanceData.quality_cv_mean && (
              <div className="metric">
                <span className="metric-label">CV R²:</span>
                <span className="metric-value">
                  {performanceData.quality_cv_mean.toFixed(3)}
                  {performanceData.quality_cv_std && (
                    <span className="metric-std"> ±{performanceData.quality_cv_std.toFixed(3)}</span>
                  )}
                </span>
              </div>
            )}
          </div>
        </div>

        <div className="perf-card">
          <div className="perf-label">Quantity Model</div>
          <div className="perf-metrics">
            <div className="metric">
              <span className="metric-label">R² Score:</span>
              <span className="metric-value">{performanceData.quantity_score?.toFixed(3) || 'N/A'}</span>
            </div>
            {performanceData.quantity_cv_mean && (
              <div className="metric">
                <span className="metric-label">CV R²:</span>
                <span className="metric-value">
                  {performanceData.quantity_cv_mean.toFixed(3)}
                  {performanceData.quantity_cv_std && (
                    <span className="metric-std"> ±{performanceData.quantity_cv_std.toFixed(3)}</span>
                  )}
                </span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default ModelPerformance;

