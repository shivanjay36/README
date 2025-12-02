import React from 'react';
import { Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import './ParameterComparison.css';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

function ParameterComparison({ float, prediction }) {
  if (!float || !prediction) return null;

  const data = {
    labels: ['Temperature', 'Salinity', 'Oxygen', 'Nitrate', 'Phosphate', 'Chlorophyll', 'Depth'],
    datasets: [
      {
        label: 'Actual Values',
        data: [
          float.temperature,
          float.salinity,
          float.oxygen,
          float.nitrate,
          float.phosphate,
          float.chlorophyll,
          float.depth / 100 // Normalize depth for visualization
        ],
        backgroundColor: 'rgba(102, 126, 234, 0.6)',
        borderColor: 'rgba(102, 126, 234, 1)',
        borderWidth: 2,
      },
      {
        label: 'Optimal Range (Mid)',
        data: [18, 35, 5.5, 2, 1, 2, 5],
        backgroundColor: 'rgba(76, 175, 80, 0.4)',
        borderColor: 'rgba(76, 175, 80, 1)',
        borderWidth: 2,
        borderDash: [5, 5],
      }
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top',
      },
      title: {
        display: true,
        text: 'Parameter Comparison vs Optimal',
        font: {
          size: 16,
        },
      },
      tooltip: {
        callbacks: {
          label: function(context) {
            let label = context.dataset.label || '';
            if (label) {
              label += ': ';
            }
            if (context.dataIndex === 6) {
              // Depth - show actual value
              label += context.parsed.y * 100 + ' m';
            } else {
              label += context.parsed.y.toFixed(2);
              if (context.dataIndex < 2) label += '°C/PSU';
              else if (context.dataIndex < 6) label += ' mg/L';
            }
            return label;
          }
        }
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        title: {
          display: true,
          text: 'Normalized Values',
        },
      },
    },
  };

  return (
    <div className="parameter-comparison">
      <div className="chart-wrapper">
        <Bar data={data} options={options} />
      </div>
    </div>
  );
}

export default ParameterComparison;

