import axios from 'axios';

// Configure axios to always send cookies
const api = axios.create({
  baseURL: 'http://localhost:8000/api/auth',
  withCredentials: true, // This ensures cookies are sent with requests
});

export default api;