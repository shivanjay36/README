import React, { useEffect, useState } from 'react';
import { Marker, Circle, Popup } from 'react-leaflet';
import L from 'leaflet';
import './AnimatedMarker.css';

function AnimatedMarker({ float, prediction, onFloatClick, timeIndex }) {
  const [pulseAnimation, setPulseAnimation] = useState(1);

  useEffect(() => {
    // Pulse animation for high-quality spots
    if (prediction && (prediction.fish_quality > 70 || prediction.fish_quantity > 300)) {
      const interval = setInterval(() => {
        setPulseAnimation(prev => (prev === 1 ? 1.3 : 1));
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [prediction]);

  if (!float) return null;
  
  // Use default values if prediction is missing
  const quality = prediction?.fish_quality || 50;
  const quantity = prediction?.fish_quantity || 150;

  // Determine marker color based on quality and quantity
  // Colors fade over time for spots with dropping values
  const getMarkerColor = () => {
    // Simulate degradation: as time progresses, adjust thresholds
    const timeAdjustment = timeIndex * 2; // Quality drops by 2 per time period
    
    const adjustedQuality = Math.max(0, quality - timeAdjustment);
    const adjustedQuantity = Math.max(0, quantity - timeAdjustment * 10);
    
    if (adjustedQuality > 70 && adjustedQuantity > 300) return '#00ff00'; // Bright green - excellent
    if (adjustedQuality > 70 || adjustedQuantity > 300) return '#90ee90'; // Light green - very good
    if (adjustedQuality > 50 && adjustedQuantity > 200) return '#ffff00'; // Yellow - good
    if (adjustedQuality > 40 || adjustedQuantity > 150) return '#ffa500'; // Orange - moderate
    return '#ff0000'; // Red - poor
  };

  const getCircleColor = () => {
    const timeAdjustment = timeIndex * 2;
    const adjustedQuality = Math.max(0, quality - timeAdjustment);
    const adjustedQuantity = Math.max(0, quantity - timeAdjustment * 10);
    
    if (adjustedQuality > 70 && adjustedQuantity > 300) return '#00ff00';
    if (adjustedQuality > 70 || adjustedQuantity > 300) return '#90ee90';
    if (adjustedQuality > 50 && adjustedQuantity > 200) return '#ffff00';
    if (adjustedQuality > 40 || adjustedQuantity > 150) return '#ffa500';
    return '#ff0000';
  };

  const getOpacity = () => {
    // Fade based on time progression - simulate degradation over time
    // As timeIndex increases, spots with lower quality/quantity fade more
    const timeDecay = timeIndex * 0.05; // 5% fade per time period
    const maxPossible = 100;
    const qualityRatio = quality / maxPossible;
    const quantityRatio = quantity / 500;
    const combinedRatio = (qualityRatio + quantityRatio) / 2;
    
    // High quality/quantity spots fade less, low ones fade more
    const baseOpacity = Math.max(0.3, Math.min(0.9, combinedRatio));
    const timeFade = timeDecay * (1 - combinedRatio); // Low quality fades faster
    return Math.max(0.2, baseOpacity - timeFade);
  };

  const markerColor = getMarkerColor();
  const circleColor = getCircleColor();
  const opacity = getOpacity();

  // Create custom icon with color
  const icon = L.divIcon({
    className: 'animated-marker-icon',
    html: `<div style="
      background-color: ${markerColor};
      width: 20px;
      height: 20px;
      border-radius: 50%;
      border: 3px solid white;
      box-shadow: 0 0 10px ${markerColor};
      animation: pulse ${pulseAnimation}s ease-in-out infinite;
      opacity: ${opacity};
    "></div>`,
    iconSize: [20, 20],
    iconAnchor: [10, 10],
  });

  return (
    <>
      <Circle
        center={[float.lat, float.lon]}
        radius={150000}
        pathOptions={{
          color: circleColor,
          fillColor: circleColor,
          fillOpacity: opacity * 0.3,
          weight: 3,
        }}
        className="animated-circle"
      />
      <Marker
        position={[float.lat, float.lon]}
        icon={icon}
        eventHandlers={{
          click: () => onFloatClick(float)
        }}
      >
        <Popup>
          <div>
            <h3>Float {float.id}</h3>
            <p><strong>Temperature:</strong> {float.temperature}°C</p>
            <p><strong>Oxygen:</strong> {float.oxygen} mg/L</p>
            <p><strong>Depth:</strong> {float.depth} m</p>
            {prediction && (
              <>
                <p><strong>Quality:</strong> {prediction.fish_quality.toFixed(1)}/100</p>
                <p><strong>Quantity:</strong> {prediction.fish_quantity.toFixed(1)}/500</p>
                <div style={{marginTop: '8px', padding: '8px', background: '#f0f0f0', borderRadius: '4px'}}>
                  <small>
                    {prediction.fish_quantity > 300 ? '🐟 High' : 
                     prediction.fish_quantity > 150 ? '🐠 Medium' : '🐡 Low'} Density
                  </small>
                </div>
              </>
            )}
            <button
              onClick={() => onFloatClick(float)}
              style={{
                marginTop: '10px',
                padding: '5px 10px',
                cursor: 'pointer',
                backgroundColor: '#007bff',
                color: 'white',
                border: 'none',
                borderRadius: '4px'
              }}
            >
              View Details
            </button>
          </div>
        </Popup>
      </Marker>
    </>
  );
}

export default AnimatedMarker;

