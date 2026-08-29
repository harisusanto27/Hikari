const supabase = require("../config/supabase");

// 1. Register User Baru
exports.register = async (req, res) => {
  const { email, password } = req.body;

  try {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
    });

    if (error) throw error;

    res.status(201).json({
      status: "Success",
      message:
        "Registrasi berhasil! Silakan cek email untuk verifikasi (jika aktif).",
      user: data.user,
    });
  } catch (err) {
    res.status(400).json({ status: "Error", message: err.message });
  }
};

// 2. Login User
exports.login = async (req, res) => {
  const { email, password } = req.body;

  try {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) throw error;

    res.json({
      status: "Success",
      message: "Login berhasil!",
      session: data.session,
      user: data.user,
    });
  } catch (err) {
    res.status(400).json({ status: "Error", message: err.message });
  }
};
