import axios from "axios";

export const API = axios.create({
  baseURL: "http://localhost:5000/api/messages",
  timeout: 10000,
  headers: {
    "Content-Type": "application/json"
  }
});

// Add response interceptor for error handling
API.interceptors.response.use(
  response => response,
  error => {
    console.error("API Error:", error.message);
    if (error.response) {
      console.error("Response:", error.response.data);
    }
    return Promise.reject(error);
  }
);
