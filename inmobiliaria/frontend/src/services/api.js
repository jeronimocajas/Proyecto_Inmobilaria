import axios from 'axios';

const API = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:8000',
});

API.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Auth
export const register   = (data)  => API.post('/auth/register', data);
export const login      = (data)  => API.post('/auth/login', data);
export const getMe      = ()      => API.get('/auth/me');

// Properties
export const getProperties  = (params) => API.get('/properties', { params });
export const getProperty    = (id)     => API.get(`/properties/${id}`);
export const createProperty = (data)   => API.post('/properties', data);
export const updateProperty = (id, d)  => API.put(`/properties/${id}`, d);
export const deleteProperty = (id)     => API.delete(`/properties/${id}`);
export const changeStatus   = (id, s)  => API.patch(`/properties/${id}/status`, null, { params: { status: s } });
export const uploadImages   = (id, fd) => API.post(`/properties/${id}/images`, fd, { headers: { 'Content-Type': 'multipart/form-data' } });

// Search
export const searchProps = (params) => API.get('/search', { params });

// Contact
export const createInquiry    = (data)       => API.post('/inquiries', data);
export const getAgentInquiries= ()           => API.get('/inquiries/agent');
export const getClientInquiries=()           => API.get('/inquiries/client');
export const getMessages      = (id)         => API.get(`/inquiries/${id}/messages`);
export const sendMessage      = (id, data)   => API.post(`/inquiries/${id}/messages`, data);

// Reports
export const getSummaryReport      = (p) => API.get('/reports/summary', { params: p });
export const getTransactionsReport = (p) => API.get('/reports/transactions', { params: p });

export default API;
