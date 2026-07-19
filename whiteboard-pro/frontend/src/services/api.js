import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  withCredentials: true,
});

// Attach the JWT from localStorage (fallback auth strategy alongside the cookie).
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('wbp_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Global 401 handling: clear stale session so the UI can redirect to login.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('wbp_token');
    }
    return Promise.reject(error);
  }
);

export default api;
