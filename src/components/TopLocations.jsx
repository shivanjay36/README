import React, { useMemo } from 'react';
import './TopLocations.css';

function TopLocations({ predictions }) {
  const topLocations = useMemo(() => {
    if (!predictions || predictions.length === 0) return [];

    // Calculate combined score (weighted: 40% quality + 60% quantity normalized)
    const scored = predictions.map(pred => ({
      ...pred,
      combinedScore: (pred.fish_quality / 100) * 0.4 + (pred.fish_quantity / 500) * 0.6
    }));

    // Sort by combined score and take top 5
    return scored
      .sort((a, b) => b.combinedScore - a.combinedScore)
      .slice(0, 5);
  }, [predictions]);

  if (topLocations.length === 0) {
    return (
      <div className="top-locations">
        <h3>🏆 Top 5 Fishing Locations</h3>
        <p className="no-data">No predictions available</p>
      </div>
    );
  }

  return (
    <div className="top-locations">
      <h3>🏆 Top 5 Fishing Locations</h3>
      <div className="locations-table">
        <table>
          <thead>
            <tr>
              <th>Rank</th>
              <th>Coordinates</th>
              <th>Quality</th>
              <th>Quantity</th>
              <th>Score</th>
            </tr>
          </thead>
          <tbody>
            {topLocations.map((location, idx) => (
              <tr key={location.id} className={idx === 0 ? 'top-rank' : ''}>
                <td className="rank-cell">
                  <span className={`rank-badge rank-${idx + 1}`}>
                    {idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : `#${idx + 1}`}
                  </span>
                </td>
                <td className="coord-cell">
                  {location.latitude?.toFixed(2) || location.lat?.toFixed(2)}, 
                  {location.longitude?.toFixed(2) || location.lon?.toFixed(2)}
                </td>
                <td className="quality-cell">
                  <span className={`quality-badge quality-${location.fish_quality > 70 ? 'high' : location.fish_quality >= 40 ? 'med' : 'low'}`}>
                    {location.fish_quality.toFixed(1)}
                  </span>
                </td>
                <td className="quantity-cell">
                  <span className="quantity-value">
                    {location.fish_quantity.toFixed(1)}
                  </span>
                </td>
                <td className="score-cell">
                  <div className="score-bar">
                    <div 
                      className="score-fill"
                      style={{ width: `${location.combinedScore * 100}%` }}
                    ></div>
                    <span className="score-text">{(location.combinedScore * 100).toFixed(1)}%</span>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default TopLocations;

