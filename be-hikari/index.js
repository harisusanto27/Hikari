const express = require("express");
const cors = require("cors");
require("dotenv").config();

const authRoutes = require("./routes/authRoutes");
const transactionRoutes = require("./routes/transactionRoutes");
const categoryRoutes = require("./routes/categoryRoutes");
const midtransClient = require("midtrans-client");

const app = express();

// Middleware CORS
app.use(
  cors({
    origin: "*",
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  }),
);

app.use(express.json());

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/transactions", transactionRoutes);
app.use("/api/categories", categoryRoutes);

// Route Test
app.get("/", (req, res) => {
  res.json({ message: "Hikari Finance Backend Running Ready!" });
});

// Export app untuk Vercel Serverless
module.exports = app;

// 1. Inisialisasi Snap Midtrans
let snap = new midtransClient.Snap({
  isProduction: true,
  serverKey: process.env.MIDTRANS_SERVER_KEY,
});

// 2. Buat endpoint untuk request traktir
app.post("/api/traktir", async (req, res) => {
  try {
    // 1. Tangkap angka yang dikirim dari frontend
    const { amount } = req.body;

    let parameter = {
      transaction_details: {
        order_id: "KOPI-" + Math.floor(Math.random() * 1000000),
        gross_amount: parseInt(amount), // 2. Jadikan nominal dinamis
      },
      item_details: [
        {
          id: "KOP-01",
          price: parseInt(amount),
          quantity: 1,
          name: "Traktir Kopi",
        },
      ],
      credit_card: {
        secure: true,
      },
    };

    const transaction = await snap.createTransaction(parameter);
    res.json({ token: transaction.token });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: error.message });
  }
});
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`=================================`);
  console.log(`🚀 Server Backend aktif di port ${PORT}`);
  console.log(`=================================`);
});
