import axios from "axios";
import { supabase } from "../config/supabase"; // Sesuaikan path lokasi file supabaseClient lu

const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000",
});

// Interceptor Async: Selalu ambil token SEGAR dari Supabase Session tiap ada request
API.interceptors.request.use(
  async (config) => {
    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      // Utamakan token segar dari session Supabase, fallback ke localStorage jika session belum ready
      const token = session?.access_token || localStorage.getItem("token");

      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch (error) {
      console.error("Gagal mengambil session token Supabase:", error);
    }
    return config;
  },
  (error) => Promise.reject(error),
);

export default API;
