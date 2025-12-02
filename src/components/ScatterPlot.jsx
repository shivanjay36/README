import React, { useMemo } from 'react';
import { Scatter } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Legend,
} from 'chart.js';
import './ScatterPlot.css';

ChartJS.register(LinearScale, PointElement, LineElement, Tooltip, Legend);

function ScatterPlot({ predictions, floats }) {
  const scatterData = useMemo(() => {
    if (!predictions || !floats || predictions.length === 0) return null;

    const data = predictions.map((pred, idx) => {
      const float = floats.find(f => f.id === pred.id);
      return {
        x: float ? float.oxygen : 0,
        y: pred.fish_quantity,
        label: pred.id
      };
    });

    return {
      datasets: [
        {
          label: 'Oxygen vs Fish Quantity',
          data: data,
          backgroundColor: 'rgba(102, 126, 234, 0.6)',
          borderColor: 'rgba(102, 126, 234, 1)',
          pointRadius: 6,
          pointHoverRadius: 8,
        },
      ],
    };
  }, [predictions, floats]);

  if (!scatterData) return null;

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top',
      },
      title: {
        display: true,
        text: 'Oxygen vs Fish Quantity Relationship',
        font: {
          size: 16,
        },
      },
      tooltip: {
        callbacks: {
          label: function(context) {
            const point = context.raw;
            return `Float: ${point.label}, Oxygen: ${point.x} mg/L, Quantity: ${point.y.toFixed(1)}`;
          }
        }
      }
    },
    scales: {
      x: {
        title: {
          display: true,
          text: 'Oxygen (mg/L)',
        },
      },
      y: {
        title: {
          display: true,
          text: 'Fish Quantity',
        },
      },
    },
  };

  return (
    <div className="scatter-plot">
      <div className="chart-wrapper">
        <Scatter data={scatterData} options={options} />
      </div>
    </div>
  );
}

export default ScatterPlot;

