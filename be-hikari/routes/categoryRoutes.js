const express = require("express");
const router = express.Router();
const supabase = require("../config/supabase");
const verifyToken = require("../middleware/authMiddleware"); // atau samakan dengan yang ada di transactionRoutes.js

// GET /api/categories
router.get("/", verifyToken, async (req, res) => {
  try {
    const userId = req.user.id;
    const { data, error } = await supabase
      .from("categories")
      .select("*")
      .eq("user_id", userId);

    if (error) throw error;
    // Pastikan mengembalikan array langsung dalam properti `data`
    return res.json({ status: "Success", data: data || [] });
  } catch (err) {
    return res.status(500).json({ status: "Error", message: err.message });
  }
});

// POST /api/categories
router.post("/", verifyToken, async (req, res) => {
  try {
    const userId = req.user.id;
    const { name, type } = req.body;

    const { data, error } = await supabase
      .from("categories")
      .insert([{ user_id: userId, name, type }])
      .select();

    if (error) throw error;
    return res.json({ status: "Success", data: data[0] });
  } catch (err) {
    return res.status(500).json({ status: "Error", message: err.message });
  }
});

// DELETE /api/categories/:name - Hapus kategori kustom berdasarkan nama
router.delete("/:name", verifyToken, async (req, res) => {
  try {
    const userId = req.user.id;
    const { name } = req.params;

    const { error } = await supabase
      .from("categories")
      .delete()
      .eq("user_id", userId)
      .eq("name", name);

    if (error) throw error;
    return res.json({
      status: "Success",
      message: "Kategori berhasil dihapus",
    });
  } catch (err) {
    return res.status(500).json({ status: "Error", message: err.message });
  }
});

module.exports = router;
