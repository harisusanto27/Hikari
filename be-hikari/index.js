const express = require("express");
const cors = require("cors");
require("dotenv").config();

const authRoutes = require("./routes/authRoutes");
const transactionRoutes = require("./routes/transactionRoutes");
const categoryRoutes = require("./routes/categoryRoutes");

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/transactions", transactionRoutes);
app.use("/api/categories", categoryRoutes);

// Test Route Utama
app.get("/", (req, res) => {
  res.json({ message: "Hikari Finance Backend Running Ready!" });
});

app.listen(PORT, () => {
  console.log(`Server Hikari running di http://localhost:${PORT}`);
});

module.exports = app;
