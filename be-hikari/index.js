const express = require("express");
const cors = require("cors");
require("dotenv").config();

const authRoutes = require("./routes/authRoutes");
const transactionRoutes = require("./routes/transactionRoutes");
const categoryRoutes = require("./routes/categoryRoutes");

const app = express();
const PORT = process.env.PORT || 5000;

// Konfigurasi CORS Komprehensif (Mengatasi Isu Preflight di Vercel)
const corsOptions = {
  origin: "*", // Mengizinkan domain apapun (termasuk localhost & Vercel FE)
  methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
  credentials: true,
};

// Middleware
app.use(cors(corsOptions));
app.options("*", cors(corsOptions)); // Handle preflight OPTIONS request
app.use(express.json());

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/transactions", transactionRoutes);
app.use("/api/categories", categoryRoutes);

// Test Route Utama
app.get("/", (req, res) => {
  res.json({ message: "Hikari Finance Backend Running Ready!" });
});

// Jalankan Server Lokal (Hanya di Environment Non-Vercel)
if (process.env.NODE_ENV !== "production") {
  app.listen(PORT, () => {
    console.log(`Server Hikari running di http://localhost:${PORT}`);
  });
}

module.exports = app;
