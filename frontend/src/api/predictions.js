import api from './index';

export const predict = (data) => api.post('/predictions/predict', data);
export const getPredictions = (params) => api.get('/predictions', { params });
export const getPrediction = (id) => api.get(`/predictions/${id}`);
export const deletePrediction = (id) => api.delete(`/predictions/${id}`);
