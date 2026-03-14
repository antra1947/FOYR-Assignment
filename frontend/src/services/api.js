import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

export const fetchRootItems = async () => {
  const response = await axios.get(`${API_URL}/items`);
  return response.data;
};

export const fetchChildren = async (parentId) => {
  const response = await axios.get(`${API_URL}/items/${parentId}/children`);
  return response.data;
};