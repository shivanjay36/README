import React, { useState, useEffect } from 'react';
import FloatMap from './components/FloatMap';
import Sidebar from './components/Sidebar';
import PredictionChart from './components/PredictionChart';
import RadarChart from './components/RadarChart';
import ChatAssistant from './components/ChatAssistant';
import QuantityDisplay from './components/QuantityDisplay';
import TopLocations from './components/TopLocations';
import StatisticsCards from './components/StatisticsCards';
import ParameterComparison from './components/ParameterComparison';
import QualityDistribution from './components/QualityDistribution';
import ScatterPlot from './components/ScatterPlot';
import CorrelationHeatmap from './components/CorrelationHeatmap';
import FilterPanel from './components/FilterPanel';
import InDepthAnalysis from './components/InDepthAnalysis';
import ParameterTimeSeries from './components/ParameterTimeSeries';
import TimeSlider from './components/TimeSlider';
import ModelPerformance from './components/ModelPerformance';
import LoadingSpinner from './components/LoadingSpinner';
import ErrorBoundary from './components/ErrorBoundary';
import Dashboard from './components/Dashboard';
import { predictBulk, trainModels } from './api';
import floatsData from './data/floats.json';
import './App.css';

function App() {
  const [floats, setFloats] = useState([]);
  const [predictions, setPredictions] = useState([]);
  const [selectedFloat, setSelectedFloat] = useState(null);
  const [selectedPrediction, setSelectedPrediction] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [chatOpen, setChatOpen] = useState(false);
  const [filters, setFilters] = useState({
    minQuality: 0,
    maxQuality: 100,
    minQuantity: 0,
    maxQuantity: 500,
  });
  const [timeIndex, setTimeIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const maxTimePeriods = 12;
  const [modelPerformance, setModelPerformance] = useState(null);
  const [view, setView] = useState('dashboard'); // 'dashboard', 'map'

  useEffect(() => {
    loadFloatsAndPredict();
  }, []);

  // Auto-play time progression
  useEffect(() => {
    if (isPlaying) {
      const interval = setInterval(() => {
        setTimeIndex(prev => (prev + 1) % maxTimePeriods);
      }, 2000); // Change every 2 seconds
      return () => clearInterval(interval);
    }
  }, [isPlaying, maxTimePeriods]);

  const loadFloatsAndPredict = async () => {
    try {
      setLoading(true);
      setError(null);
      setFloats(floatsData);
      
      console.log('Loading predictions for', floatsData.length, 'floats...');
      
      // Call bulk prediction with timeout handling
      const results = await predictBulk(floatsData);
      
      if (!results || results.length === 0) {
        throw new Error('No predictions returned from backend');
      }
      
      console.log('Received', results.length, 'predictions');
      setPredictions(results);
      setError(null);
      
    } catch (err) {
      console.error('Error loading data:', err);
      const errorMessage = err.message || 'Failed to load predictions';
      setError(`Error: ${errorMessage}. Make sure the backend is running on http://localhost:8000 and models are trained.`);
      
      // Set empty predictions so UI doesn't crash
      setPredictions([]);
    } finally {
      setLoading(false);
    }
  };

  const handleFloatClick = (float) => {
    setSelectedFloat(float);
    // Find corresponding prediction
    const prediction = predictions.find(p => p.id === float.id);
    setSelectedPrediction(prediction);
  };

  const handleCloseSidebar = () => {
    setSelectedFloat(null);
    setSelectedPrediction(null);
  };

  const handleFilterChange = (newFilters) => {
    setFilters(newFilters);
  };

  // Filter floats based on predictions
  const filteredFloats = floats.filter(float => {
    const prediction = predictions.find(p => p.id === float.id);
    if (!prediction) return false;
    return (
      prediction.fish_quality >= filters.minQuality &&
      prediction.fish_quality <= filters.maxQuality &&
      prediction.fish_quantity >= filters.minQuantity &&
      prediction.fish_quantity <= filters.maxQuantity
    );
  });

  return (
    <ErrorBoundary>
      <div className="app">
        <div className="app-header">
        <div className="header-content">
          <div>
            <h1>🌊 Ocean Intelligence</h1>
            <p>Fish Quality & Quantity Prediction from Argo Float Data</p>
          </div>
          <button 
            className="chat-toggle-btn"
            onClick={() => setChatOpen(!chatOpen)}
            title="Open Chat Assistant"
          >
            💬 Chat Assistant
          </button>
        </div>
        {loading && <div className="loading-indicator">Loading predictions...</div>}
        {error && <div className="error-indicator">{error}</div>}
      </div>

      {loading ? (
        <div className="loading-screen">
          <LoadingSpinner message="Loading predictions from backend..." />
          <p style={{textAlign: 'center', color: '#666', marginTop: '20px'}}>
            This may take a few seconds. Make sure the backend is running.
          </p>
        </div>
      ) : error ? (
        <div className="error-screen">
          <div className="error-content">
            <h2>⚠️ Error Loading Data</h2>
            <p>{error}</p>
            <button 
              onClick={loadFloatsAndPredict}
              className="retry-button"
            >
              🔄 Retry
            </button>
            <div className="troubleshooting">
              <h3>Troubleshooting:</h3>
              <ul>
                <li>Make sure backend is running: <code>cd backend && python main.py</code></li>
                <li>Check if models are trained: Visit <code>http://localhost:8000/train</code></li>
                <li>Verify backend is accessible: <code>http://localhost:8000</code></li>
                <li>Check browser console (F12) for detailed errors</li>
              </ul>
            </div>
          </div>
        </div>
      ) : view === 'dashboard' ? (
        <div className="dashboard-view">
          <Dashboard 
            predictions={predictions} 
            floats={floats}
            onNavigate={setView}
            onOpenChat={() => setChatOpen(true)}
          />
          <div className="dashboard-actions">
          <button 
            className="nav-button primary"
            onClick={() => setView('map')}
          >
            🗺️ View Map & Analytics
          </button>
          </div>
        </div>
      ) : (
        <div className="app-content">
          <div className="view-header">
            <button 
              className="back-button"
              onClick={() => setView('dashboard')}
            >
              ← Back to Dashboard
            </button>
            <div className="view-title">
              <h2>🗺️ Map & Analytics</h2>
              <p>Interactive map with comprehensive analytics dashboard</p>
            </div>
          </div>
          
          {/* Combined Map & Analytics View */}
          <div className="combined-view">
            <div className="left-panel">
              <StatisticsCards predictions={predictions} />
              {modelPerformance && <ModelPerformance performanceData={modelPerformance} />}
              <FilterPanel onFilterChange={handleFilterChange} />
              <TopLocations predictions={predictions} />
              <QualityDistribution predictions={predictions} />
              <ScatterPlot predictions={predictions} floats={floats} />
              <CorrelationHeatmap predictions={predictions} />
            </div>
            <div className="map-container">
              <FloatMap
                floats={filteredFloats.length > 0 ? filteredFloats : floats}
                predictions={predictions.length > 0 ? predictions.filter(p => filteredFloats.some(f => f.id === p.id)) : []}
                onFloatClick={handleFloatClick}
                selectedFloat={selectedFloat}
                timeIndex={timeIndex}
              />
              <TimeSlider
                timeIndex={timeIndex}
                maxTime={maxTimePeriods}
                onTimeChange={setTimeIndex}
                isPlaying={isPlaying}
                onPlayPause={() => setIsPlaying(!isPlaying)}
              />
            </div>
          </div>
        </div>
      )}

        {selectedFloat && (
          <div className="sidebar-wrapper">
            <Sidebar
              float={selectedFloat}
              prediction={selectedPrediction}
              onClose={handleCloseSidebar}
            />
            {selectedPrediction && (
              <div className="charts-container">
                <div className="chart-section">
                  <InDepthAnalysis float={selectedFloat} prediction={selectedPrediction} />
                </div>
                <div className="chart-section">
                  <ParameterTimeSeries float={selectedFloat} />
                </div>
                <div className="chart-section">
                  <RadarChart prediction={selectedPrediction} />
                </div>
                <div className="chart-section">
                  <ParameterComparison float={selectedFloat} prediction={selectedPrediction} />
                </div>
                <div className="chart-section">
                  <PredictionChart prediction={selectedPrediction} type="quality" />
                </div>
                <div className="chart-section">
                  <PredictionChart prediction={selectedPrediction} type="quantity" />
                </div>
              </div>
            )}
          </div>
        )}
        
        <ChatAssistant isOpen={chatOpen} onClose={() => setChatOpen(false)} />
      </div>
    </ErrorBoundary>
  );
}

export default App;

