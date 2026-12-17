import axios from 'axios';

// In development the CRA proxy (package.json) forwards /api to localhost:5000.
// In production set REACT_APP_API_URL to the backend URL.
const api = axios.create({ baseURL: `${process.env.REACT_APP_API_URL || ''}/api` });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401 && localStorage.getItem('token')) {
      localStorage.removeItem('token');
      window.location.assign('/login');
    }
    return Promise.reject(err);
  }
);

export const errorText = (err) => err.response?.data?.error || err.message || 'Something went wrong';

export default api;
