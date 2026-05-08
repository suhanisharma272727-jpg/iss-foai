import { useMemo } from 'react';
import { Line, Doughnut } from 'react-chartjs-2';
import {
  Chart as ChartJS, CategoryScale, LinearScale, PointElement,
  LineElement, ArcElement, Tooltip, Legend, Filler
} from 'chart.js';
import { formatTime } from '../utils';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, ArcElement, Tooltip, Legend, Filler);

// Custom plugin to draw text in the center of a doughnut chart
const centerTextPlugin = {
  id: 'centerText',
  beforeDraw: (chart) => {
    if (chart.config.type !== 'doughnut') return;
    const { width, height, ctx } = chart;
    ctx.restore();
    const fontSize = (height / 160).toFixed(2);
    ctx.font = `600 ${fontSize}em Inter`;
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#ffffff';

    const text = chart.data.datasets[0].data.reduce((a, b) => a + b, 0);
    const textX = Math.round((width - ctx.measureText(text).width) / 2);
    const textY = height / 2 + 10; // Slightly offset for legend

    ctx.fillText(text, textX, textY);
    
    ctx.font = `400 ${(height / 400).toFixed(2)}em Inter`;
    ctx.fillStyle = '#5a5a5a';
    const subtext = 'TOTAL';
    const subtextX = Math.round((width - ctx.measureText(subtext).width) / 2);
    const subtextY = height / 2 - 20;
    ctx.fillText(subtext, subtextX, subtextY);
    
    ctx.save();
  },
};

ChartJS.register(centerTextPlugin);

export default function ChartsPanel({ speedHistory, articles, onCategoryClick }) {
  const speedData = useMemo(() => ({
    labels: speedHistory.map(s => formatTime(s.time)),
    datasets: [{
      label: 'ISS Speed',
      data: speedHistory.map(s => s.speed),
      borderColor: '#2d7ff9',
      backgroundColor: (context) => {
        const ctx = context.chart.ctx;
        const gradient = ctx.createLinearGradient(0, 0, 0, 400);
        gradient.addColorStop(0, 'rgba(45, 127, 249, 0.4)');
        gradient.addColorStop(1, 'rgba(45, 127, 249, 0)');
        return gradient;
      },
      fill: true,
      tension: 0.4,
      pointRadius: 0,
      pointHitRadius: 20,
      borderWidth: 3,
    }],
  }), [speedHistory]);

  const speedOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: '#121212',
        titleColor: '#ffffff',
        bodyColor: '#2d7ff9',
        borderColor: '#1a1a1a',
        borderWidth: 1,
        padding: 12,
        displayColors: false,
        callbacks: {
          label: (item) => `${item.formattedValue} km/h`
        }
      },
    },
    scales: {
      x: { 
        ticks: { color: '#5a5a5a', font: { size: 10 }, maxTicksLimit: 10 }, 
        grid: { display: false } 
      },
      y: { 
        ticks: { color: '#5a5a5a', font: { size: 10 } }, 
        grid: { color: '#0f0f0f' },
        border: { dash: [4, 4] }
      },
    },
  };

  const catCounts = useMemo(() => {
    const counts = {};
    articles.forEach(a => { counts[a.category] = (counts[a.category] || 0) + 1; });
    return counts;
  }, [articles]);

  const doughnutData = useMemo(() => ({
    labels: Object.keys(catCounts).map(c => c.toUpperCase()),
    datasets: [{
      data: Object.values(catCounts),
      backgroundColor: ['#2d7ff9', '#8b5cf6', '#2dd4a0', '#f5a623', '#f25555'],
      hoverBackgroundColor: ['#4c8fff', '#a78bfa', '#6ee7b7', '#fbbf24', '#f87171'],
      borderColor: '#0f0f0f',
      borderWidth: 4,
      hoverOffset: 10,
      cutout: '75%',
    }],
  }), [catCounts]);

  const doughnutOptions = {
    responsive: true,
    maintainAspectRatio: false,
    onClick: (_, elements) => {
      if (elements.length > 0 && onCategoryClick) {
        const idx = elements[0].index;
        const cat = Object.keys(catCounts)[idx];
        onCategoryClick(cat);
      }
    },
    plugins: {
      legend: {
        position: 'bottom',
        labels: { 
          color: '#a0a0a0', 
          font: { size: 11, weight: '500' }, 
          padding: 20,
          usePointStyle: true,
          pointStyle: 'circle'
        },
      },
    },
  };

  return (
    <div className="charts-grid" style={{ gridTemplateColumns: '1.5fr 1fr', height: 'calc(100vh - 160px)', minHeight: '600px' }}>
      <div className="card" style={{ display: 'flex', flexDirection: 'column' }}>
        <div className="card-header">
          <div>
            <div className="card-title">📈 Orbital Velocity</div>
            <div className="card-subtitle">Real-time speed fluctuations in km/h</div>
          </div>
        </div>
        <div className="chart-box" style={{ flex: 1, marginTop: 20 }}>
          {speedHistory.length > 1 ? (
            <Line data={speedData} options={speedOptions} />
          ) : (
            <div className="error-box" style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <div style={{ textAlign: 'center' }}>
                <div className="spinner" style={{ marginBottom: 16 }}></div>
                <p>Establishing telemetry link...</p>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="card" style={{ display: 'flex', flexDirection: 'column' }}>
        <div className="card-header">
          <div>
            <div className="card-title">📊 News Intelligence</div>
            <div className="card-subtitle">Global distribution by category</div>
          </div>
        </div>
        <div className="chart-box" style={{ flex: 1, marginTop: 20, padding: '20px' }}>
          {articles.length > 0 ? (
            <Doughnut data={doughnutData} options={doughnutOptions} />
          ) : (
            <div className="error-box" style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <p>No article data available.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
