import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Equipment API calls
export const equipmentAPI = {
  getAll: () => api.get('/equipment'),
  
  getById: (id) => api.get(`/equipment/${id}`),
  
  create: (data) => api.post('/equipment', data),
  
  delete: (id) => api.delete(`/equipment/${id}`),
  
  checkUniqueCode: (code) => api.get(`/equipment/check-unique-code/${code}`),
};

// Service History API calls
export const serviceHistoryAPI = {
  getAll: () => api.get('/service-history'),
  
  getByEquipmentId: (equipmentId) => 
    api.get(`/service-history/equipment/${equipmentId}`),
};

export default api;
