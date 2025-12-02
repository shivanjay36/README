import React from 'react';
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';
import './TimeSeriesChart.css';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

function TimeSeriesChart({ timeSeriesData, parameter, label, unit, color }) {
  if (!timeSeriesData || timeSeriesData.length === 0) {
    return (
      <div className="time-series-chart">
        <p>No time series data available</p>
      </div>
    );
  }

  const data = {
    labels: timeSeriesData.map((_, idx) => `T${idx + 1}`),
    datasets: [
      {
        label: label,
        data: timeSeriesData,
        borderColor: color || 'rgba(102, 126, 234, 1)',
        backgroundColor: color ? color.replace('1)', '0.2)') : 'rgba(102, 126, 234, 0.2)',
        borderWidth: 2,
        fill: true,
        tension: 0.4,
        pointRadius: 4,
        pointHoverRadius: 6,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: true,
        position: 'top',
      },
      title: {
        display: true,
        text: `${label} Over Time`,
        font: {
          size: 14,
        },
      },
      tooltip: {
        callbacks: {
          label: function(context) {
            return `${label}: ${context.parsed.y.toFixed(2)} ${unit || ''}`;
          }
        }
      }
    },
    scales: {
      y: {
        beginAtZero: false,
        title: {
          display: true,
          text: `${label} (${unit || ''})`,
        },
      },
      x: {
        title: {
          display: true,
          text: 'Time Period',
        },
      },
    },
  };

  return (
    <div className="time-series-chart">
      <div className="chart-wrapper">
        <Line data={data} options={options} />
      </div>
    </div>
  );
}

export default TimeSeriesChart;

