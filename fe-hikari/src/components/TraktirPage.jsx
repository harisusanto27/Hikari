import React, { useState, useRef } from "react";
// Import gambar QRIS DANA lu (pastikan ekstensi sesuai: .jpeg atau .png)
import qrisImage from "../assets/qris-dana.jpeg";

export default function TraktirPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");

  const [isProcessing, setIsProcessing] = useState(false);
  const [showQR, setShowQR] = useState(false);

  // Buat referensi untuk memindahkan fokus kursor
  const emailRef = useRef(null);
  const messageRef = useRef(null);

  const processTraktir = async (e) => {
    e.preventDefault();
    setIsProcessing(true);

    try {
      // 1. Tembak data form langsung ke Formspree (GANTI URL-NYA)
      await fetch("https://formspree.io/f/xbgdwjze", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          Nama: name,
          Email: email,
          Pesan: message,
        }),
      });

      // Simulasi jeda loading sebentar sebelum nampilin QRIS
      setTimeout(() => {
        setShowQR(true);
        setIsProcessing(false);
      }, 500);
    } catch (error) {
      console.error("Gagal memproses", error);
      alert("Waduh, server lagi ngopi, coba lagi nanti!");
      setIsProcessing(false);
    }
  };

  // Fungsi untuk reset form pas tombol Selesai diklik
  const handleKembali = () => {
    setShowQR(false);
    setName("");
    setEmail("");
    setMessage("");
  };

  // Fungsi untuk menangani Enter di kolom Nama
  const handleNameKeyDown = (e) => {
    if (e.key === "Enter") {
      e.preventDefault(); // Cegah form submit
      emailRef.current?.focus(); // Pindah ke email
    }
  };

  // Fungsi untuk menangani Enter di kolom Email
  const handleEmailKeyDown = (e) => {
    if (e.key === "Enter") {
      e.preventDefault(); // Cegah form submit
      messageRef.current?.focus(); // Pindah ke textarea pesan
    }
  };

  // Fungsi untuk menangani Enter di kolom Pesan
  const handleMessageKeyDown = (e) => {
    // Kalau user tekan Enter (tanpa tombol Shift)
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault(); // Cegah textarea bikin baris baru
      // Eksekusi klik otomatis pada tombol submit form
      e.target.form.requestSubmit();
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md mx-auto bg-white rounded-3xl shadow-xl overflow-hidden">
        {/* Header Section */}
        <div className="bg-slate-900 px-6 py-8 text-center">
          <h2 className="text-3xl font-black text-white mb-2">
            Traktir Kopi ☕
          </h2>
          <p className="text-slate-300 text-sm">
            Dukung developer Hikari Finance agar terus semangat ngoding dan
            update fitur!
          </p>
        </div>

        {showQR ? (
          // --- LAYAR TAMPILAN QRIS (UKURAN FULL) ---
          <div className="p-6 sm:p-8 text-center animate-fade-in">
            <h3 className="text-2xl font-bold text-slate-800 mb-4">
              Scan QRIS Berikut
            </h3>

            {/* Container Gambar Diperbesar */}
            <div className="bg-slate-100 p-3 rounded-2xl inline-block mb-4 w-full border border-slate-200 shadow-sm">
              <img
                src={qrisImage}
                alt="QRIS DANA Hikari Finance"
                className="w-full h-auto object-contain rounded-xl"
              />
            </div>

            <p className="text-sm text-slate-600 mb-6">
              Buka aplikasi DANA / m-Banking kamu, scan QR di atas, lalu{" "}
              <span className="font-bold text-slate-900">
                masukkan nominal secara manual
              </span>
              .
            </p>

            <div className="space-y-3">
              {/* Tombol Download QRIS */}
              <a
                href={qrisImage}
                download="QRIS-Hikari-Finance.jpeg"
                className="flex justify-center items-center w-full py-3.5 rounded-xl font-bold text-white bg-emerald-600 hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-200"
              >
                {/* Ikon Download */}
                <svg
                  className="w-5 h-5 mr-2"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2.5}
                    d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
                  />
                </svg>
                Download Gambar QRIS
              </a>

              {/* Tombol Kembali */}
              <button
                onClick={handleKembali}
                className="w-full py-3.5 rounded-xl font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 transition-all"
              >
                Selesai & Kembali
              </button>
            </div>
          </div>
        ) : (
          // --- LAYAR FORM INPUT DATA DIRI ---
          <div className="p-6 sm:p-8">
            <form onSubmit={processTraktir} className="space-y-5">
              {/* Input Nama */}
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Nama Kamu:
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  onKeyDown={handleNameKeyDown}
                  className="w-full px-4 py-3 rounded-xl border-2 border-slate-200 focus:outline-none focus:border-slate-900 font-medium text-slate-800"
                  placeholder="Misal: Ari ganteng"
                  required
                />
              </div>

              {/* Input Email */}
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Email:
                </label>
                <input
                  type="email"
                  value={email}
                  ref={emailRef}
                  onChange={(e) => setEmail(e.target.value)}
                  onKeyDown={handleEmailKeyDown}
                  className="w-full px-4 py-3 rounded-xl border-2 border-slate-200 focus:outline-none focus:border-slate-900 font-medium text-slate-800"
                  placeholder="argan@example.com"
                  required
                />
              </div>

              {/* Pesan untuk Developer */}
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Pesan untuk Developer (Opsional):
                </label>
                <textarea
                  value={message}
                  ref={messageRef}
                  onChange={(e) => setMessage(e.target.value)}
                  onKeyDown={handleMessageKeyDown}
                  rows="3"
                  className="w-full px-4 py-3 rounded-xl border-2 border-slate-200 focus:outline-none focus:border-slate-900 text-slate-700 resize-none"
                  placeholder="Semangat terus ngodingnya bang!"
                ></textarea>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isProcessing}
                className="w-full py-4 rounded-xl font-black text-white bg-slate-900 hover:bg-slate-800 disabled:opacity-50 disabled:cursor-not-allowed transition-all text-lg shadow-xl shadow-slate-300 mt-2"
              >
                {isProcessing ? "Memproses..." : "Lanjut Traktir via QRIS"}
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
