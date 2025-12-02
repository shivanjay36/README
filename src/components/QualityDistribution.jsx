import React, { useMemo } from 'react';
import { Doughnut } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
} from 'chart.js';
import './QualityDistribution.css';

ChartJS.register(ArcElement, Tooltip, Legend);

function QualityDistribution({ predictions }) {
  const distribution = useMemo(() => {
    if (!predictions || predictions.length === 0) {
      return { high: 0, medium: 0, low: 0 };
    }

    return {
      high: predictions.filter(p => p.fish_quality > 70).length,
      medium: predictions.filter(p => p.fish_quality >= 40 && p.fish_quality <= 70).length,
      low: predictions.filter(p => p.fish_quality < 40).length
    };
  }, [predictions]);

  const data = {
    labels: ['High Quality (>70)', 'Medium Quality (40-70)', 'Low Quality (<40)'],
    datasets: [
      {
        data: [distribution.high, distribution.medium, distribution.low],
        backgroundColor: [
          'rgba(76, 175, 80, 0.8)',
          'rgba(255, 193, 7, 0.8)',
          'rgba(244, 67, 54, 0.8)',
        ],
        borderColor: [
          'rgba(76, 175, 80, 1)',
          'rgba(255, 193, 7, 1)',
          'rgba(244, 67, 54, 1)',
        ],
        borderWidth: 2,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom',
      },
      tooltip: {
        callbacks: {
          label: function(context) {
            const label = context.label || '';
            const value = context.parsed;
            const total = distribution.high + distribution.medium + distribution.low;
            const percentage = total > 0 ? ((value / total) * 100).toFixed(1) : 0;
            return `${label}: ${value} (${percentage}%)`;
          }
        }
      }
    },
  };

  return (
    <div className="quality-distribution">
      <h4>Quality Distribution</h4>
      <div className="chart-wrapper">
        <Doughnut data={data} options={options} />
      </div>
    </div>
  );
}

export default QualityDistribution;

