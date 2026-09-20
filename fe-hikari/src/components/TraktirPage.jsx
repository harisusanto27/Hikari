import React, { useState } from "react";
import API from "../api/axios";

export default function TraktirPage() {
  const [amount, setAmount] = useState(25000); // Default nominal
  const [message, setMessage] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);

  // Preset tombol nominal instan
  const presetAmounts = [10000, 25000, 50000, 100000];

  const processTraktir = async (e) => {
    e.preventDefault();

    if (!amount || amount < 1000) {
      alert("Minimal traktiran Rp 1.000 ya!");
      return;
    }

    setIsProcessing(true);
    try {
      // Kirim nominal (dan pesan) ke backend
      const response = await API.post("/api/traktir", {
        amount: amount.toString(),
        message: message,
      });
      const snapToken = response.data.token;

      // Panggil popup Midtrans Snap
      window.snap.pay(snapToken, {
        onSuccess: function (result) {
          console.log("Sukses:", result);
          alert("Wah, makasih banyak traktiran dan pesannya bro!");
        },
        onPending: function (result) {
          console.log("Pending:", result);
        },
        onError: function (result) {
          console.error("Gagal:", result);
          alert("Yah, pembayarannya gagal.");
        },
        onClose: function () {
          console.log("Popup ditutup user");
        },
      });
    } catch (error) {
      console.error("Gagal memuat Snap", error);
      alert("Server lagi ngopi, coba lagi nanti!");
    } finally {
      setIsProcessing(false);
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

        {/* Form Section */}
        <div className="p-6 sm:p-8">
          <form onSubmit={processTraktir} className="space-y-6">
            {/* Pilihan Nominal */}
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-3">
                Pilih Nominal:
              </label>
              <div className="grid grid-cols-2 gap-3">
                {presetAmounts.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setAmount(preset)}
                    className={`py-2 px-4 rounded-xl font-bold text-sm border-2 transition-all ${
                      amount === preset
                        ? "border-slate-900 bg-slate-900 text-white"
                        : "border-slate-200 text-slate-600 hover:border-slate-400"
                    }`}
                  >
                    Rp {preset.toLocaleString("id-ID")}
                  </button>
                ))}
              </div>
            </div>

            {/* Input Nominal Custom */}
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                Atau masukkan nominal lain:
              </label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 font-bold">
                  Rp
                </span>
                <input
                  type="number"
                  min="1000"
                  value={amount}
                  onChange={(e) => setAmount(Number(e.target.value))}
                  className="w-full pl-12 pr-4 py-3 rounded-xl border-2 border-slate-200 focus:outline-none focus:border-slate-900 font-bold text-slate-800"
                  placeholder="10000"
                  required
                />
              </div>
            </div>

            {/* Pesan untuk Developer */}
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                Pesan untuk Developer (Opsional):
              </label>
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                rows="3"
                className="w-full px-4 py-3 rounded-xl border-2 border-slate-200 focus:outline-none focus:border-slate-900 text-slate-700 resize-none"
                placeholder="Semangat terus ngodingnya bang!"
              ></textarea>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isProcessing}
              className="w-full py-4 rounded-xl font-bold text-white bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all text-lg shadow-lg shadow-emerald-200"
            >
              {isProcessing
                ? "Memproses..."
                : `Traktir Rp ${amount.toLocaleString("id-ID")}`}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
