// src/services/api.js
import axios from 'axios';

// IMPORTANT: Your actual API Gateway base URL
const API_BASE_URL = 'https://wo3ht39eb9.execute-api.us-east-1.amazonaws.com/prod';

if (!API_BASE_URL) {
  console.error("REACT_APP_API_BASE_URL is not defined. Please check Amplify build settings.");
}

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Function to set the Authorization header for authenticated requests
export const setAuthToken = (token) => {
  if (token) {
    api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
  } else {
    delete api.defaults.headers.common['Authorization'];
  }
};

export default api;