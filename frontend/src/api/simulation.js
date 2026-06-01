import api from './index';

export const runSimulation = (data) => api.post('/simulation/run', data);
export const getSimulations = () => api.get('/simulation');
