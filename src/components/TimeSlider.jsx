import React from 'react';
import './TimeSlider.css';

function TimeSlider({ timeIndex, maxTime, onTimeChange, isPlaying, onPlayPause }) {
  return (
    <div className="time-slider-container">
      <div className="time-controls">
        <button 
          className="play-pause-btn"
          onClick={onPlayPause}
          title={isPlaying ? 'Pause' : 'Play'}
        >
          {isPlaying ? '⏸️' : '▶️'}
        </button>
        <div className="slider-wrapper">
          <label>Time Period: T{timeIndex + 1}</label>
          <input
            type="range"
            min="0"
            max={maxTime - 1}
            value={timeIndex}
            onChange={(e) => onTimeChange(parseInt(e.target.value))}
            className="time-slider"
          />
        </div>
        <div className="time-info">
          <span>{timeIndex + 1} / {maxTime}</span>
        </div>
      </div>
    </div>
  );
}

export default TimeSlider;

