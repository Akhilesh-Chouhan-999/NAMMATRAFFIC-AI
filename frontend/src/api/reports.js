import api from './index';

export const generateReport = (data) => api.post('/reports/generate', data);
export const getReports = () => api.get('/reports');
export const downloadReport = (id) =>
  api.get(`/reports/${id}/download`, { responseType: 'blob' });
