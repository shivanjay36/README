import React from 'react';
import {
  Chart as ChartJS,
  RadialLinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
  Legend
} from 'chart.js';
import { Radar } from 'react-chartjs-2';
import './RadarChart.css';

ChartJS.register(
  RadialLinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
  Legend
);

function RadarChart({ prediction }) {
  if (!prediction) return null;

  // Prepare data for radar chart
  const getCombinedValue = (param) => {
    const quality = prediction.shap_quality?.[param] || 0;
    const quantity = prediction.shap_quantity?.[param] || 0;
    return quality + quantity;
  };

  const rawData = {
    Temperature: getCombinedValue('temperature'),
    Salinity: getCombinedValue('salinity'),
    Oxygen: getCombinedValue('oxygen'),
    Nitrate: getCombinedValue('nitrate'),
    Phosphate: getCombinedValue('phosphate'),
    Chlorophyll: getCombinedValue('chlorophyll'),
    Depth: getCombinedValue('depth')
  };

  // Normalize values to 0-100 scale for better visualization
  const values = Object.values(rawData);
  const maxValue = Math.max(...values.map(v => Math.abs(v)));
  const minValue = Math.min(...values.map(v => Math.abs(v)));
  const range = maxValue - minValue;

  const normalizedValues = range > 0 
    ? values.map(v => ((v - minValue) / range) * 100)
    : values.map(() => 50); // If all values are same, center them

  const data = {
    labels: Object.keys(rawData),
    datasets: [
      {
        label: 'Combined Impact',
        data: normalizedValues,
        backgroundColor: 'rgba(102, 126, 234, 0.2)',
        borderColor: 'rgba(102, 126, 234, 1)',
        borderWidth: 2,
        pointBackgroundColor: 'rgba(102, 126, 234, 1)',
        pointBorderColor: '#fff',
        pointHoverBackgroundColor: '#fff',
        pointHoverBorderColor: 'rgba(102, 126, 234, 1)',
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    scales: {
      r: {
        beginAtZero: true,
        min: 0,
        max: 100,
        ticks: {
          stepSize: 20,
          font: {
            size: 10
          }
        },
        pointLabels: {
          font: {
            size: 12
          }
        },
        grid: {
          color: 'rgba(0, 0, 0, 0.1)'
        }
      },
    },
    plugins: {
      legend: {
        display: true,
        position: 'top',
      },
      tooltip: {
        callbacks: {
          label: function(context) {
            const label = context.dataset.label || '';
            const value = context.parsed.r;
            const param = context.label;
            const rawVal = rawData[param];
            return `${label}: ${value.toFixed(1)}% (raw: ${rawVal.toFixed(3)})`;
          }
        }
      }
    },
  };

  return (
    <div className="radar-chart-container">
      <h4>Feature Impact Radar</h4>
      <p className="radar-description">Combined impact of ocean parameters on predictions</p>
      <div className="radar-chart-wrapper">
        <Radar data={data} options={options} />
      </div>
    </div>
  );
}

export default RadarChart;

