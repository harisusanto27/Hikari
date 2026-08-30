const supabase = require("../config/supabase");

// 1. Ambil Semua Transaksi milik User yang sedang Login
exports.getTransactions = async (req, res) => {
  try {
    const { data, error } = await supabase
      .from("transactions")
      .select("*")
      .eq("user_id", req.user.id)
      .order("date", { ascending: false });

    if (error) throw error;

    res.json({ status: "Success", data });
  } catch (err) {
    res.status(500).json({ status: "Error", message: err.message });
  }
};

// 2. Tambah Transaksi Baru (Single / Bulk)
exports.createTransaction = async (req, res) => {
  try {
    const payload = req.body;

    // Cek apakah data yang dikirim berbentuk array (bulk) atau objek tunggal
    const isArray = Array.isArray(payload);
    const formattedData = isArray
      ? payload.map((item) => ({ ...item, user_id: req.user.id }))
      : [{ ...payload, user_id: req.user.id }];

    const { data, error } = await supabase
      .from("transactions")
      .insert(formattedData)
      .select();

    if (error) throw error;

    res.status(201).json({
      status: "Success",
      message: "Transaksi berhasil disimpan!",
      data,
    });
  } catch (err) {
    res.status(400).json({ status: "Error", message: err.message });
  }
};

// 3. Update Transaksi berdasarkan ID
exports.updateTransaction = async (req, res) => {
  const { id } = req.params;
  try {
    const { data, error } = await supabase
      .from("transactions")
      .update(req.body)
      .eq("id", id)
      .eq("user_id", req.user.id)
      .select();

    if (error) throw error;

    res.json({
      status: "Success",
      message: "Transaksi berhasil diperbarui!",
      data,
    });
  } catch (err) {
    res.status(400).json({ status: "Error", message: err.message });
  }
};

// 4. Hapus Transaksi berdasarkan ID
exports.deleteTransaction = async (req, res) => {
  const { id } = req.params;
  try {
    console.log("--> Request Hapus ID:", id);
    console.log("--> User ID Login:", req.user?.id);

    // Tambahkan .select() di akhir untuk mengecek data apa yang beneran terhapus
    const { data, error } = await supabase
      .from("transactions")
      .delete()
      .eq("id", id)
      .eq("user_id", req.user.id)
      .select();

    if (error) throw error;

    console.log("--> Data yang berhasil terhapus dari Supabase:", data);

    if (!data || data.length === 0) {
      console.log(
        "⚠️ WARNING: Tidak ada baris data di Supabase yang cocok dengan ID tersebut!",
      );
    }

    res.json({
      status: "Success",
      message: "Transaksi berhasil dihapus!",
      deletedData: data,
    });
  } catch (err) {
    console.error("Error Delete:", err.message);
    res.status(400).json({ status: "Error", message: err.message });
  }
};
