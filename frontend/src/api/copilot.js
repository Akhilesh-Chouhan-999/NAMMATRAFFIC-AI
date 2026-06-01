import api from './index';

export const chat = (messages) => api.post('/copilot/chat', { messages });
