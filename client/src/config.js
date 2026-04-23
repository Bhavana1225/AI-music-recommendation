// API Configuration
const API_BASE_URL = import.meta.env.MODE === 'production' 
  ? 'https://api.example.com' 
  : 'http://localhost:5000';

export default API_BASE_URL;