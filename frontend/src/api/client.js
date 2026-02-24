import axios from 'axios';
import { getStoredToken } from '../auth/AuthContext';

const API_BASE = process.env.REACT_APP_API_URL || '/api';

const client = axios.create({
  baseURL: API_BASE,
  headers: { 'Content-Type': 'application/json' },
});

client.interceptors.request.use((config) => {
  const token = getStoredToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

client.interceptors.response.use(
  (r) => r,
  (err) => {
    const msg = err.response?.data?.message || err.response?.data?.validationErrors?.join(', ') || err.message;
    return Promise.reject(new Error(msg));
  }
);

export default client;
