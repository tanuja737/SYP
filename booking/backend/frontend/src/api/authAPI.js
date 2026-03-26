import api from './config';

export const authAPI = {
  // Login
  login: async (email, password) => {
    return await api.post('/auth/login', { email, password });
  },

  // Register
  register: async (userData) => {
    return await api.post('/auth/register', userData);
  },

  // Get current user profile
  getProfile: async () => {
    return await api.get('/auth/me');
  },
};
