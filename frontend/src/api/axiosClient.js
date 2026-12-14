import axios from 'axios';

// In production, VITE_API_URL can be set to the backend domain (e.g. 'https://api.example.com')
// or set to '' (empty string) to use same-origin reverse-proxy (/api) via Nginx or Cloudflare.
// In development, it defaults to 'http://localhost:8080'.
export const API_BASE_URL = typeof import.meta.env.VITE_API_URL === 'string'
  ? import.meta.env.VITE_API_URL
  : 'http://localhost:8080';

const axiosClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request Interceptor: Attach JWT Token
axiosClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response Interceptor: Format responses & handle unauthorized
axiosClient.interceptors.response.use(
  (response) => {
    // Return standard ApiResponse payload
    return response.data;
  },
  (error) => {
    const payload = error.response?.data;
    const fields = payload?.message === 'Validation failed' && payload.data && typeof payload.data === 'object'
      ? Object.values(payload.data).join('; ') : '';
    const message = fields || payload?.message || (error.code === 'ECONNABORTED'
      ? 'The request timed out. Please try again.' : error.message) || 'An unexpected error occurred';
    if (error.response?.status === 401) {
      // If unauthorized token, clear token if expired
      if (localStorage.getItem('token') && !window.location.pathname.includes('/login')) {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.location.href = '/login?expired=true';
      }
    }
    return Promise.reject(new Error(message));
  }
);

export default axiosClient;
