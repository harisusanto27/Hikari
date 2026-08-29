const express = require("express");
const router = express.Router();
const supabase = require("../config/supabase");
const verifyToken = require("../middleware/verifyToken");

// GET /api/categories - Ambil semua kategori kustom milik user
router.get("/", verifyToken, async (req, res) => {
  try {
    const userId = req.user.id;
    const { data, error } = await supabase
      .from("categories")
      .select("*")
      .eq("user_id", userId);

    if (error) throw error;
    res.json({ status: "Success", data });
  } catch (err) {
    res.status(500).json({ status: "Error", message: err.message });
  }
});

// POST /api/categories - Simpan kategori kustom baru
router.post("/", verifyToken, async (req, res) => {
  try {
    const userId = req.user.id;
    const { name, type } = req.body;

    const { data, error } = await supabase
      .from("categories")
      .insert([{ user_id: userId, name, type }])
      .select();

    if (error) throw error;
    res.json({ status: "Success", data: data[0] });
  } catch (err) {
    res.status(500).json({ status: "Error", message: err.message });
  }
});

module.exports = router;
