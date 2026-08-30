import axios from "axios";

const API = axios.create({
  baseURL: "https://hikari-rho.vercel.app",
});

// Interceptor agar Token selalu ter-update dari localStorage tiap kali request
API.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error),
);

export default API;
