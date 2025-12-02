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

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

function PredictionChart({ prediction, type = 'quality' }) {
  if (!prediction || !prediction[`shap_${type}`]) {
    return <div>No SHAP data available</div>;
  }

  const shapData = prediction[`shap_${type}`];
  const features = Object.keys(shapData);
  const values = Object.values(shapData);

  // Sort by absolute value for better visualization
  const sorted = features
    .map((f, i) => ({ feature: f, value: values[i] }))
    .sort((a, b) => Math.abs(b.value) - Math.abs(a.value));

  const data = {
    labels: sorted.map(item => item.feature),
    datasets: [
      {
        label: `SHAP Contribution (${type})`,
        data: sorted.map(item => item.value),
        backgroundColor: sorted.map(item =>
          item.value > 0 ? 'rgba(75, 192, 192, 0.6)' : 'rgba(255, 99, 132, 0.6)'
        ),
        borderColor: sorted.map(item =>
          item.value > 0 ? 'rgba(75, 192, 192, 1)' : 'rgba(255, 99, 132, 1)'
        ),
        borderWidth: 1,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false,
      },
      title: {
        display: true,
        text: `Feature Contributions (${type === 'quality' ? 'Fish Quality' : 'Fish Quantity'})`,
        font: {
          size: 16,
        },
      },
      tooltip: {
        callbacks: {
          label: function(context) {
            return `${context.parsed.y > 0 ? '+' : ''}${context.parsed.y.toFixed(3)}`;
          },
        },
      },
    },
    scales: {
      y: {
        beginAtZero: false,
        title: {
          display: true,
          text: 'SHAP Value',
        },
      },
      x: {
        title: {
          display: true,
          text: 'Features',
        },
      },
    },
  };

  return (
    <div style={{ height: '300px', marginTop: '20px' }}>
      <Bar data={data} options={options} />
    </div>
  );
}

export default PredictionChart;

