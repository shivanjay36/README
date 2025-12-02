import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 30000, // 30 second timeout
});

// Add request interceptor for logging
api.interceptors.request.use(
  (config) => {
    console.log(`API Request: ${config.method?.toUpperCase()} ${config.url}`);
    return config;
  },
  (error) => {
    console.error('API Request Error:', error);
    return Promise.reject(error);
  }
);

// Add response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.code === 'ECONNABORTED') {
      console.error('Request timeout');
      return Promise.reject(new Error('Request timeout - backend is taking too long to respond'));
    }
    if (error.response) {
      console.error('API Error:', error.response.status, error.response.data);
      return Promise.reject(new Error(error.response.data?.detail || error.response.data?.message || 'API request failed'));
    }
    if (error.request) {
      console.error('No response from server:', error.request);
      return Promise.reject(new Error('Cannot connect to backend. Make sure it is running on http://localhost:8000'));
    }
    console.error('Error:', error.message);
    return Promise.reject(error);
  }
);

export const trainModels = async () => {
  const response = await api.post('/train');
  return response.data;
};

export const getModelPerformance = async () => {
  // This would be a separate endpoint, but for now we'll use train response
  try {
    const response = await api.post('/train');
    return response.data;
  } catch (e) {
    return null;
  }
};

export const predictSingle = async (floatData) => {
  const response = await api.post('/predict', floatData);
  return response.data;
};

export const predictBulk = async (floats) => {
  const response = await api.post('/predict/bulk', floats);
  return response.data;
};

export const ragQuery = async (query) => {
  const response = await api.post('/rag/query', { query });
  return response.data;
};

export default api;

