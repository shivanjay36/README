import React, { useMemo } from 'react';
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
import './CorrelationHeatmap.css';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

function CorrelationHeatmap({ predictions }) {
  const correlations = useMemo(() => {
    if (!predictions || predictions.length === 0) return null;

    // Calculate average SHAP values for each parameter
    const avgShapQuality = {};
    const avgShapQuantity = {};
    const params = ['temperature', 'salinity', 'oxygen', 'nitrate', 'phosphate', 'chlorophyll', 'depth'];

    params.forEach(param => {
      const qualityVals = predictions.map(p => p.shap_quality?.[param] || 0);
      const quantityVals = predictions.map(p => p.shap_quantity?.[param] || 0);
      avgShapQuality[param] = qualityVals.reduce((a, b) => a + b, 0) / qualityVals.length;
      avgShapQuantity[param] = quantityVals.reduce((a, b) => a + b, 0) / quantityVals.length;
    });

    return { quality: avgShapQuality, quantity: avgShapQuantity };
  }, [predictions]);

  if (!correlations) return null;

  const params = ['Temperature', 'Salinity', 'Oxygen', 'Nitrate', 'Phosphate', 'Chlorophyll', 'Depth'];

  const data = {
    labels: params,
    datasets: [
      {
        label: 'Quality Impact',
        data: params.map(p => correlations.quality[p.toLowerCase()] || 0),
        backgroundColor: 'rgba(102, 126, 234, 0.6)',
        borderColor: 'rgba(102, 126, 234, 1)',
        borderWidth: 2,
      },
      {
        label: 'Quantity Impact',
        data: params.map(p => correlations.quantity[p.toLowerCase()] || 0),
        backgroundColor: 'rgba(76, 175, 80, 0.6)',
        borderColor: 'rgba(76, 175, 80, 1)',
        borderWidth: 2,
      },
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
        text: 'Average Parameter Impact on Predictions',
        font: {
          size: 16,
        },
      },
    },
    scales: {
      y: {
        beginAtZero: false,
        title: {
          display: true,
          text: 'Average SHAP Value',
        },
      },
    },
  };

  return (
    <div className="correlation-heatmap">
      <div className="chart-wrapper">
        <Bar data={data} options={options} />
      </div>
    </div>
  );
}

export default CorrelationHeatmap;

