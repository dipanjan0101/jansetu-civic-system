import api from './api';

export const authService = {
  login: async (email, password) => {
    const response = await api.post('/auth/login', { email, password });
    localStorage.setItem('token', response.access_token);
    return response;
  },

  register: async (userData) => {
    const response = await api.post('/auth/register', userData);
    localStorage.setItem('token', response.access_token);
    return response;
  },

  logout: () => {
    localStorage.removeItem('token');
  },

  getProfile: async () => {
    const response = await api.get('/auth/profile');
    return response.user;
  },

  updateProfile: async (userData) => {
    const response = await api.put('/auth/profile', userData);
    return response.user;
  }
};