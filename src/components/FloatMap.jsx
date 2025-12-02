import React, { useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Circle, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import MapLegend from './MapLegend';
import AnimatedMarker from './AnimatedMarker';
import 'leaflet/dist/leaflet.css';
import 'leaflet.heat';

// Fix for default marker icons
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
});

// Heatmap layer component
function HeatmapLayer({ data }) {
  const map = useMap();
  const heatLayerRef = useRef(null);

  useEffect(() => {
    if (!data || data.length === 0) return;

    // Prepare heatmap data
    const heatData = data
      .filter(item => item.latitude && item.longitude && item.fish_quantity)
      .map(item => [item.latitude, item.longitude, item.fish_quantity]);

    // Remove existing heat layer
    if (heatLayerRef.current) {
      map.removeLayer(heatLayerRef.current);
    }

    // Add new heat layer
    if (heatData.length > 0) {
      // Normalize intensity for better visualization
      const maxQuantity = Math.max(...heatData.map(d => d[2]));
      const normalizedData = heatData.map(d => [d[0], d[1], d[2] / maxQuantity]);
      
      const heatLayer = L.heatLayer(normalizedData, {
        radius: 30,
        blur: 20,
        maxZoom: 17,
        minOpacity: 0.4,
        gradient: {
          0.0: 'blue',
          0.3: 'cyan',
          0.5: 'lime',
          0.7: 'yellow',
          0.9: 'orange',
          1.0: 'red'
        }
      });
      heatLayer.addTo(map);
      heatLayerRef.current = heatLayer;
    }

    return () => {
      if (heatLayerRef.current) {
        map.removeLayer(heatLayerRef.current);
      }
    };
  }, [data, map]);

  return null;
}

function FloatMap({ floats, predictions, onFloatClick, selectedFloat, timeIndex = 0 }) {
  const getCircleColor = (quality) => {
    if (quality > 70) return 'green';
    if (quality >= 40) return 'yellow';
    return 'red';
  };

  const getCircleOpacity = (quality) => {
    return quality > 70 ? 0.3 : quality >= 40 ? 0.25 : 0.2;
  };

  // Create predictions map for quick lookup
  const predictionsMap = {};
  if (predictions) {
    predictions.forEach(pred => {
      predictionsMap[pred.id] = pred;
    });
  }

  return (
    <MapContainer
      center={[-8, 75]}
      zoom={4}
      style={{ height: '100%', width: '100%' }}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      
      <HeatmapLayer data={predictions || []} />
      <MapLegend />

      {floats.map((float) => {
        const prediction = predictionsMap[float.id];
        
        // Show marker even without prediction (with default values)
        return (
          <AnimatedMarker
            key={float.id}
            float={float}
            prediction={prediction || { fish_quality: 50, fish_quantity: 150 }}
            onFloatClick={onFloatClick}
            timeIndex={timeIndex}
          />
        );
      })}
    </MapContainer>
  );
}

export default FloatMap;

