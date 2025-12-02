import React from 'react';
import './QuantityDisplay.css';

function QuantityDisplay({ quantity, maxQuantity = 500 }) {
  const percentage = (quantity / maxQuantity) * 100;
  const getQuantityLevel = () => {
    if (quantity > 300) return 'high';
    if (quantity > 150) return 'medium';
    return 'low';
  };

  const level = getQuantityLevel();

  return (
    <div className="quantity-display">
      <div className="quantity-header">
        <h4>Fish Quantity</h4>
        <span className={`quantity-badge ${level}`}>
          {level.toUpperCase()}
        </span>
      </div>
      <div className="quantity-value">
        <span className="quantity-number">{quantity.toFixed(1)}</span>
        <span className="quantity-unit">/ {maxQuantity}</span>
      </div>
      <div className="quantity-bar-container">
        <div 
          className={`quantity-bar ${level}`}
          style={{ width: `${Math.min(percentage, 100)}%` }}
        >
          <div className="quantity-bar-fill"></div>
        </div>
        <div className="quantity-labels">
          <span>0</span>
          <span>{maxQuantity}</span>
        </div>
      </div>
      <div className="quantity-description">
        {level === 'high' && '🐟 Excellent fish population density'}
        {level === 'medium' && '🐠 Moderate fish population density'}
        {level === 'low' && '🐡 Low fish population density'}
      </div>
    </div>
  );
}

export default QuantityDisplay;

