import React, { useMemo } from 'react';
import './StatisticsCards.css';

function StatisticsCards({ predictions }) {
  const stats = useMemo(() => {
    if (!predictions || predictions.length === 0) {
      return {
        avgQuality: 0,
        avgQuantity: 0,
        maxQuality: 0,
        maxQuantity: 0,
        totalFloats: 0,
        highQualityCount: 0
      };
    }
    
    // Filter out invalid predictions
    const validPredictions = predictions.filter(p => 
      p && 
      typeof p.fish_quality === 'number' && 
      typeof p.fish_quantity === 'number' &&
      !isNaN(p.fish_quality) && 
      !isNaN(p.fish_quantity)
    );
    
    if (validPredictions.length === 0) {
      return {
        avgQuality: 0,
        avgQuantity: 0,
        maxQuality: 0,
        maxQuantity: 0,
        totalFloats: 0,
        highQualityCount: 0
      };
    }

    const qualities = validPredictions.map(p => p.fish_quality);
    const quantities = validPredictions.map(p => p.fish_quantity);

    return {
      avgQuality: qualities.reduce((a, b) => a + b, 0) / qualities.length,
      avgQuantity: quantities.reduce((a, b) => a + b, 0) / quantities.length,
      maxQuality: Math.max(...qualities),
      maxQuantity: Math.max(...quantities),
      totalFloats: validPredictions.length,
      highQualityCount: qualities.filter(q => q > 70).length
    };
  }, [predictions]);

  return (
    <div className="statistics-cards">
      <div className="stat-card">
        <div className="stat-icon">📊</div>
        <div className="stat-content">
          <div className="stat-value">{stats.avgQuality.toFixed(1)}</div>
          <div className="stat-label">Avg Quality</div>
        </div>
      </div>

      <div className="stat-card">
        <div className="stat-icon">🐟</div>
        <div className="stat-content">
          <div className="stat-value">{stats.avgQuantity.toFixed(1)}</div>
          <div className="stat-label">Avg Quantity</div>
        </div>
      </div>

      <div className="stat-card highlight">
        <div className="stat-icon">⭐</div>
        <div className="stat-content">
          <div className="stat-value">{stats.maxQuality.toFixed(1)}</div>
          <div className="stat-label">Best Quality</div>
        </div>
      </div>

      <div className="stat-card highlight">
        <div className="stat-icon">🏆</div>
        <div className="stat-content">
          <div className="stat-value">{stats.maxQuantity.toFixed(1)}</div>
          <div className="stat-label">Max Quantity</div>
        </div>
      </div>

      <div className="stat-card">
        <div className="stat-icon">🌊</div>
        <div className="stat-content">
          <div className="stat-value">{stats.totalFloats}</div>
          <div className="stat-label">Total Floats</div>
        </div>
      </div>

      <div className="stat-card">
        <div className="stat-icon">✅</div>
        <div className="stat-content">
          <div className="stat-value">{stats.highQualityCount}</div>
          <div className="stat-label">High Quality Zones</div>
        </div>
      </div>
    </div>
  );
}

export default StatisticsCards;

