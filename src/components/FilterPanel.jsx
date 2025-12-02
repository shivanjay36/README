import React, { useState } from 'react';
import './FilterPanel.css';

function FilterPanel({ onFilterChange }) {
  const [filters, setFilters] = useState({
    minQuality: 0,
    maxQuality: 100,
    minQuantity: 0,
    maxQuantity: 500,
  });

  const handleFilterChange = (key, value) => {
    const newFilters = { ...filters, [key]: value };
    setFilters(newFilters);
    onFilterChange(newFilters);
  };

  return (
    <div className="filter-panel">
      <h4>🔍 Filters</h4>
      <div className="filter-group">
        <label>Quality Range</label>
        <div className="range-inputs">
          <input
            type="number"
            min="0"
            max="100"
            value={filters.minQuality}
            onChange={(e) => handleFilterChange('minQuality', parseFloat(e.target.value) || 0)}
            placeholder="Min"
          />
          <span>to</span>
          <input
            type="number"
            min="0"
            max="100"
            value={filters.maxQuality}
            onChange={(e) => handleFilterChange('maxQuality', parseFloat(e.target.value) || 100)}
            placeholder="Max"
          />
        </div>
      </div>
      <div className="filter-group">
        <label>Quantity Range</label>
        <div className="range-inputs">
          <input
            type="number"
            min="0"
            max="500"
            value={filters.minQuantity}
            onChange={(e) => handleFilterChange('minQuantity', parseFloat(e.target.value) || 0)}
            placeholder="Min"
          />
          <span>to</span>
          <input
            type="number"
            min="0"
            max="500"
            value={filters.maxQuantity}
            onChange={(e) => handleFilterChange('maxQuantity', parseFloat(e.target.value) || 500)}
            placeholder="Max"
          />
        </div>
      </div>
    </div>
  );
}

export default FilterPanel;

