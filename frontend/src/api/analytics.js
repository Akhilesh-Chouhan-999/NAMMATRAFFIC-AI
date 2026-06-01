import api from './index';

export const getDashboard = () => api.get('/analytics/dashboard');
export const getTrends = (params) => api.get('/analytics/trends', { params });
export const getHeatmapData = (params) => api.get('/analytics/heatmap', { params });
export const getWeatherImpact = () => api.get('/analytics/weather-impact');
export const getRoadTypeImpact = () => api.get('/analytics/road-type-impact');
export const getTopZones = (params) => api.get('/analytics/top-zones', { params });
