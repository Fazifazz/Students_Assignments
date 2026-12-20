import axios from 'axios';

const API_BASE_URL =
  import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

/**
 * Shared Axios instance pointing to the ShopNest Express backend.
 */
const api = axios.create({
  baseURL: API_BASE_URL,
});

// Automatically attach JWT token (if logged in) to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('shopnest_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

/**
 * Normalizes a MongoDB product document so existing Phase 3 components
 * that expect `product.id` continue to work seamlessly alongside `_id`.
 */
export const normalizeProduct = (product) => ({
  ...product,
  id: product._id || product.id,
});

export default api;
