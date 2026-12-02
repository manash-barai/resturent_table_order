import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  timeout: 15000
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('south_pos_admin_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && localStorage.getItem('south_pos_admin_token')) {
      localStorage.removeItem('south_pos_admin_token');
      localStorage.removeItem('south_pos_admin');
      window.dispatchEvent(new Event('south-pos-auth-expired'));
    }
    return Promise.reject(error);
  }
);

export function getApiError(error) {
  const message = error.response?.data?.message || error.message || 'Request failed';
  const details = error.response?.data?.errors;
  return Array.isArray(details) && details.length
    ? `${message}: ${details.map((item) => typeof item === 'string' ? item : item.message || item.field).join(', ')}`
    : message;
}

export default api;
