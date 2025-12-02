import React, { useMemo } from 'react';
import TimeSeriesChart from './TimeSeriesChart';
import './ParameterTimeSeries.css';

function ParameterTimeSeries({ float, predictionsHistory }) {
  // Generate time series data from history or simulate it
  const timeSeriesData = useMemo(() => {
    if (!float || !predictionsHistory) {
      // Generate simulated time series data
      const periods = 12; // 12 time periods
      const baseValue = float ? float.temperature : 18;
      return Array.from({ length: periods }, (_, i) => {
        // Add some variation over time
        const variation = Math.sin(i * 0.5) * 2 + Math.random() * 1;
        return baseValue + variation;
      });
    }
    return predictionsHistory.map(p => p.temperature || 18);
  }, [float, predictionsHistory]);

  const salinityData = useMemo(() => {
    if (!float) return [];
    const periods = 12;
    const baseValue = float.salinity;
    return Array.from({ length: periods }, (_, i) => {
      const variation = Math.sin(i * 0.3) * 0.5 + Math.random() * 0.3;
      return baseValue + variation;
    });
  }, [float]);

  const oxygenData = useMemo(() => {
    if (!float) return [];
    const periods = 12;
    const baseValue = float.oxygen;
    return Array.from({ length: periods }, (_, i) => {
      const variation = Math.sin(i * 0.4) * 0.8 + Math.random() * 0.4;
      return Math.max(1, baseValue + variation);
    });
  }, [float]);

  const nitrateData = useMemo(() => {
    if (!float) return [];
    const periods = 12;
    const baseValue = float.nitrate;
    return Array.from({ length: periods }, (_, i) => {
      const variation = Math.sin(i * 0.6) * 0.5 + Math.random() * 0.3;
      return Math.max(0, baseValue + variation);
    });
  }, [float]);

  const phosphateData = useMemo(() => {
    if (!float) return [];
    const periods = 12;
    const baseValue = float.phosphate;
    return Array.from({ length: periods }, (_, i) => {
      const variation = Math.sin(i * 0.5) * 0.2 + Math.random() * 0.1;
      return Math.max(0, baseValue + variation);
    });
  }, [float]);

  const chlorophyllData = useMemo(() => {
    if (!float) return [];
    const periods = 12;
    const baseValue = float.chlorophyll;
    return Array.from({ length: periods }, (_, i) => {
      const variation = Math.sin(i * 0.7) * 0.8 + Math.random() * 0.4;
      return Math.max(0, baseValue + variation);
    });
  }, [float]);

  if (!float) return null;

  return (
    <div className="parameter-time-series">
      <h4>📈 BGC Parameters Over Time</h4>
      <div className="time-series-grid">
        <TimeSeriesChart
          timeSeriesData={timeSeriesData}
          parameter="temperature"
          label="Temperature"
          unit="°C"
          color="rgba(255, 99, 132, 1)"
        />
        <TimeSeriesChart
          timeSeriesData={salinityData}
          parameter="salinity"
          label="Salinity"
          unit="PSU"
          color="rgba(54, 162, 235, 1)"
        />
        <TimeSeriesChart
          timeSeriesData={oxygenData}
          parameter="oxygen"
          label="Oxygen"
          unit="mg/L"
          color="rgba(75, 192, 192, 1)"
        />
        <TimeSeriesChart
          timeSeriesData={nitrateData}
          parameter="nitrate"
          label="Nitrate"
          unit="mg/L"
          color="rgba(255, 206, 86, 1)"
        />
        <TimeSeriesChart
          timeSeriesData={phosphateData}
          parameter="phosphate"
          label="Phosphate"
          unit="mg/L"
          color="rgba(153, 102, 255, 1)"
        />
        <TimeSeriesChart
          timeSeriesData={chlorophyllData}
          parameter="chlorophyll"
          label="Chlorophyll"
          unit="mg/L"
          color="rgba(76, 175, 80, 1)"
        />
      </div>
    </div>
  );
}

export default ParameterTimeSeries;

