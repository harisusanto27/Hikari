import React, { useState, useRef, useEffect } from "react";
import API from "../api/axios";

export default function TransactionModal({
  isOpen,
  onClose,
  onAddTransaction,
  customCategories = [],
  refreshCategories,
}) {
  const today = new Date().toISOString().split("T")[0];

  const [type, setType] = useState("expense");
  const [date, setDate] = useState(today);

  const [categoryInput, setCategoryInput] = useState("");
  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");

  const [isEditCategoryMode, setIsEditCategoryMode] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState("");

  // Kategori bawaan
  const defaultCategories = {
    expense: [
      "Makanan & Minuman",
      "Belanja",
      "Transportasi",
      "Tagihan & Hiburan",
      "Lainnya",
    ],
    income: ["Gaji", "Bonus", "Freelance", "Investasi", "Lainnya"],
  };

  const formatCategoryName = (str) => {
    if (!str || !str.trim()) return "";
    return str
      .trim()
      .toLowerCase()
      .split(" ")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");
  };

  const customExpense = customCategories
    .filter((c) => c.type === "expense")
    .map((c) => formatCategoryName(c.name));

  const customIncome = customCategories
    .filter((c) => c.type === "income")
    .map((c) => formatCategoryName(c.name));

  const categories = {
    expense: Array.from(
      new Set([...defaultCategories.expense, ...customExpense])
    ),
    income: Array.from(
      new Set([...defaultCategories.income, ...customIncome])
    ),
  };

  const [isCategoryOpen, setIsCategoryOpen] = useState(false);
  const [sessionTransactions, setSessionTransactions] = useState([]);

  const categoryContainerRef = useRef(null);
  const categoryInputRef = useRef(null);
  const titleInputRef = useRef(null);
  const amountInputRef = useRef(null);

  // Global Keyboard Shortcuts Listener (Aktif di Background)
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e) => {
      // Esc -> Tutup Modal
      if (e.key === "Escape") {
        e.preventDefault();
        handleCloseModal();
        return;
      }

      // Ctrl + Enter -> Selesai & Tutup Modal
      if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
        e.preventDefault();
        handleCloseModal();
        return;
      }

      // Alt + 1 -> Switch to Expense
      if (e.altKey && (e.key === "1" || e.key === "e" || e.key === "E")) {
        e.preventDefault();
        handleTypeChange("expense");
        return;
      }

      // Alt + 2 -> Switch to Income
      if (e.altKey && (e.key === "2" || e.key === "i" || e.key === "I")) {
        e.preventDefault();
        handleTypeChange("income");
        return;
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen]);

  // Autoclose dropdown jika klik di luar area modal
  useEffect(() => {
    function handleClickOutside(event) {
      if (
        categoryContainerRef.current &&
        !categoryContainerRef.current.contains(event.target)
      ) {
        setIsCategoryOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  if (!isOpen) return null;

  const handleTypeChange = (newType) => {
    setType(newType);
    setCategoryInput("");
    setIsCategoryOpen(false);
    setIsEditCategoryMode(false);
    if (categoryInputRef.current) {
      categoryInputRef.current.focus();
    }
  };

  const filteredCategories = categories[type].filter((cat) => {
    if (!categoryInput.trim()) return true;
    return cat.toLowerCase().includes(categoryInput.toLowerCase());
  });

  const selectCategory = (catName) => {
    setCategoryInput(catName);
    setIsCategoryOpen(false);
    if (titleInputRef.current) {
      titleInputRef.current.focus();
    }
  };

  const handleAddNewCategory = async (rawName) => {
    if (!rawName || !rawName.trim()) return "Lainnya";

    const formatted = formatCategoryName(rawName);

    const isAlreadyExist = categories[type].some(
      (cat) => cat.toLowerCase() === formatted.toLowerCase()
    );

    if (isAlreadyExist) {
      return formatted;
    }

    try {
      await API.post("/api/categories", {
        name: formatted,
        type: type,
      });
      if (refreshCategories) await refreshCategories();
    } catch (err) {
      console.error("Gagal simpan kategori ke DB:", err);
    }

    return formatted;
  };

  const handleDeleteCategory = async (catToDelete) => {
    if (categoryInput.toLowerCase() === catToDelete.toLowerCase()) {
      setCategoryInput("");
    }

    try {
      await API.delete(`/api/categories/${encodeURIComponent(catToDelete)}`);
      if (refreshCategories) await refreshCategories();
    } catch (err) {
      console.error("Gagal delete kategori di DB:", err);
    }
  };

  const handleCategoryKeyDown = async (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      const trimmed = categoryInput.trim();
      if (!trimmed) return;

      if (filteredCategories.length > 0) {
        const exactMatch = filteredCategories.find(
          (c) => c.toLowerCase() === trimmed.toLowerCase()
        );
        const chosen = exactMatch || filteredCategories[0];
        selectCategory(chosen);
      } else {
        const saved = await handleAddNewCategory(trimmed);
        selectCategory(saved);
      }
    }
  };

  const handleTitleKeyDown = (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      if (title.trim() && amountInputRef.current) {
        amountInputRef.current.focus();
      }
    }
  };

  const handleAddSingle = async (e) => {
    e?.preventDefault();

    if (!title || !amount || !date) return;

    let userId = null;
    try {
      const savedUserStr = localStorage.getItem("user");
      if (savedUserStr) {
        const parsedUser = JSON.parse(savedUserStr);
        userId = parsedUser.id || parsedUser.user_id;
      }
    } catch (err) {
      console.error("Error parsing user localStorage:", err);
    }

    const selectedCat = categoryInput.trim() ? categoryInput : "Lainnya";
    const finalCategory = await handleAddNewCategory(selectedCat);

    const newTx = {
      ...(userId ? { user_id: userId } : {}),
      type,
      date,
      category: finalCategory,
      title,
      amount: Number(amount),
    };

    try {
      const response = await API.post("/api/transactions", newTx);

      const rawData =
        response.data?.data ||
        response.data?.transaction ||
        response.data ||
        [];
      const responseObj = Array.isArray(rawData) ? rawData[0] : rawData;

      const savedTx = {
        ...newTx,
        id: responseObj?.id || Date.now(),
        title: responseObj?.title || newTx.title,
        amount: Number(responseObj?.amount) || newTx.amount,
        category: responseObj?.category || newTx.category,
        date: responseObj?.date || newTx.date,
        type: responseObj?.type || newTx.type,
      };

      onAddTransaction(savedTx);
      setSessionTransactions((prev) => [savedTx, ...prev]);

      setTitle("");
      setAmount("");
      setCategoryInput("");

      if (categoryInputRef.current) {
        categoryInputRef.current.focus();
      }
    } catch (error) {
      console.error("Gagal simpan transaksi ke DB:", error.response?.data || error.message);
      const serverMessage =
        error.response?.data?.message ||
        error.response?.data?.error ||
        error.message;
      alert(`Gagal menyimpan transaksi! (${serverMessage})`);
    }
  };

  const handleCloseModal = () => {
    setTitle("");
    setAmount("");
    setCategoryInput("");
    setIsCategoryOpen(false);
    setIsEditCategoryMode(false);
    setSessionTransactions([]);
    onClose();
  };

  const totalExpenseSession = sessionTransactions
    .filter((t) => t.type === "expense")
    .reduce((acc, t) => acc + (Number(t.amount) || 0), 0);

  const totalIncomeSession = sessionTransactions
    .filter((t) => t.type === "income")
    .reduce((acc, t) => acc + (Number(t.amount) || 0), 0);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4">
      <div className="bg-white border border-slate-200 rounded-2xl max-w-4xl w-full p-6 shadow-xl space-y-4 max-h-[90vh] flex flex-col">
        {/* Header Modal */}
        <div className="flex justify-between items-center pb-3 border-b border-slate-100 shrink-0">
          <div>
            <h3 className="text-base font-bold text-slate-800">
              Bulk Input Transaksi
            </h3>
            <p className="text-[11px] text-slate-400">
              Tekan Enter di tiap kolom untuk pindah otomatis & simpan cepat
            </p>
          </div>
          <button
            onClick={handleCloseModal}
            className="text-slate-400 hover:text-slate-600 text-lg font-bold"
          >
            ✕
          </button>
        </div>

        {/* Body 2 Kolom */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 overflow-y-auto pr-1">
          {/* KOLOM KIRI: FORM INPUT */}
          <form
            onSubmit={handleAddSingle}
            className="space-y-3.5 border-b md:border-b-0 md:border-r md:border-slate-100 md:pr-6 pb-4 md:pb-0"
          >
            {/* 1. Tipe Transaksi */}
            <div>
              <label className="text-xs font-semibold text-slate-600 mb-1 block">
                Tipe Transaksi
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => handleTypeChange("expense")}
                  className={`py-2 px-3 rounded-xl text-xs font-bold transition-all border ${
                    type === "expense"
                      ? "bg-rose-50 border-rose-300 text-rose-700 shadow-sm"
                      : "bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100"
                  }`}
                >
                  🔴 Pengeluaran
                </button>
                <button
                  type="button"
                  onClick={() => handleTypeChange("income")}
                  className={`py-2 px-3 rounded-xl text-xs font-bold transition-all border ${
                    type === "income"
                      ? "bg-emerald-50 border-emerald-300 text-emerald-700 shadow-sm"
                      : "bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100"
                  }`}
                >
                  🟢 Pemasukan
                </button>
              </div>
            </div>

            {/* 2. Tanggal Transaksi */}
            <div>
              <label className="text-xs font-semibold text-slate-600">
                Tanggal Transaksi
              </label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full mt-1 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 font-medium"
              />
            </div>

            {/* 3. Kategori */}
            <div className="relative" ref={categoryContainerRef}>
              <div className="flex justify-between items-center mb-1">
                <label className="text-xs font-semibold text-slate-600">
                  Kategori
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setIsEditCategoryMode(!isEditCategoryMode);
                    setIsCategoryOpen(false);
                  }}
                  className="text-[11px] font-bold text-emerald-600 hover:text-emerald-700"
                >
                  {isEditCategoryMode ? "✓ Selesai Edit" : "✏️ Edit Kategori"}
                </button>
              </div>

              {!isEditCategoryMode ? (
                <>
                  <input
                    ref={categoryInputRef}
                    type="text"
                    placeholder="Pilih atau ketik kategori..."
                    value={categoryInput}
                    onFocus={() => setIsCategoryOpen(true)}
                    onChange={(e) => {
                      setCategoryInput(e.target.value);
                      setIsCategoryOpen(true);
                    }}
                    onKeyDown={handleCategoryKeyDown}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 font-medium capitalize"
                  />

                  {isCategoryOpen && (
                    <div className="absolute z-20 left-0 right-0 mt-1 bg-white border border-slate-200 rounded-xl shadow-lg p-1.5 max-h-40 overflow-y-auto space-y-0.5">
                      {filteredCategories.length === 0 ? (
                        <div
                          onClick={async () => {
                            const saved = await handleAddNewCategory(categoryInput);
                            selectCategory(saved);
                          }}
                          className="px-3 py-2 text-xs text-emerald-600 font-bold hover:bg-emerald-50 cursor-pointer rounded-lg"
                        >
                          + Tambah kategori "{categoryInput}"
                        </div>
                      ) : (
                        filteredCategories.map((cat, idx) => (
                          <div
                            key={idx}
                            onClick={() => selectCategory(cat)}
                            className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition-colors ${
                              categoryInput.toLowerCase() === cat.toLowerCase()
                                ? "bg-emerald-50 text-emerald-700 font-bold"
                                : "hover:bg-slate-50 text-slate-700"
                            }`}
                          >
                            {cat}
                          </div>
                        ))
                      )}
                    </div>
                  )}
                </>
              ) : (
                <div className="bg-slate-50 border border-slate-200 p-3 rounded-xl space-y-3 mt-1">
                  <div className="flex items-center space-x-2">
                    <input
                      type="text"
                      placeholder="Kategori baru..."
                      value={newCategoryName}
                      onChange={(e) => setNewCategoryName(e.target.value)}
                      className="flex-1 bg-white border border-slate-200 rounded-lg px-2.5 py-1 text-xs text-slate-800 focus:outline-none capitalize"
                    />
                    <button
                      type="button"
                      onClick={async () => {
                        if (!newCategoryName.trim()) return;
                        const saved = await handleAddNewCategory(newCategoryName);
                        selectCategory(saved);
                        setNewCategoryName("");
                      }}
                      className="bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold px-3 py-1 rounded-lg shadow-sm"
                    >
                      + Tambah
                    </button>
                  </div>

                  <div className="max-h-28 overflow-y-auto space-y-1.5 pt-1 border-t border-slate-200/80">
                    {categories[type].map((cat, idx) => {
                      const isDefault = defaultCategories[type].some(
                        (d) => d.toLowerCase() === cat.toLowerCase()
                      );
                      return (
                        <div
                          key={idx}
                          className="flex justify-between items-center bg-white px-2.5 py-1 rounded-lg border border-slate-100 text-xs"
                        >
                          <span className="text-slate-700 font-medium">
                            {cat}
                          </span>
                          {!isDefault ? (
                            <button
                              type="button"
                              onClick={() => handleDeleteCategory(cat)}
                              className="text-rose-500 hover:text-rose-700 font-bold text-xs"
                              title="Hapus kategori ini"
                            >
                              ✕
                            </button>
                          ) : (
                            <span className="text-[9px] text-slate-300 italic">
                              Default
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* 4. Keterangan */}
            <div>
              <label className="text-xs font-semibold text-slate-600">
                Keterangan
              </label>
              <input
                ref={titleInputRef}
                type="text"
                placeholder={
                  type === "expense"
                    ? "Misal: Beli Kopi Gayo"
                    : "Misal: Gaji Bulanan"
                }
                value={title}
                onChange={(e) => {
                  const val = e.target.value;
                  const capitalized =
                    val.charAt(0).toUpperCase() + val.slice(1);
                  setTitle(capitalized);
                }}
                onKeyDown={handleTitleKeyDown}
                className="w-full mt-1 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
              />
            </div>

            {/* 5. Nominal */}
            <div>
              <label className="text-xs font-semibold text-slate-600">
                Nominal (Rp)
              </label>
              <input
                ref={amountInputRef}
                type="number"
                placeholder="25000"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full mt-1 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 font-medium"
              />
            </div>

            {/* Tombol Input */}
            <div className="pt-2">
              <button
                type="submit"
                className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-sm flex items-center justify-center"
              >
                + Simpan ke Daftar Sesi (Enter)
              </button>
            </div>
          </form>

          {/* KOLOM KANAN: UNIFIED LIST PREVIEW */}
          <div className="flex flex-col justify-between space-y-3 min-h-[300px]">
            <div>
              <div className="flex items-center justify-between border-b border-slate-100 pb-2 mb-3">
                <span className="text-xs font-bold text-slate-700">
                  Daftar Input Sesi Ini
                </span>
                <span className="text-[10px] text-slate-400 font-medium">
                  {sessionTransactions.length} item
                </span>
              </div>

              <div className="max-h-[250px] overflow-y-auto space-y-2 pr-1">
                {sessionTransactions.length === 0 ? (
                  <div className="text-center py-12 text-slate-400 text-xs border border-dashed border-slate-200 rounded-xl">
                    Belum ada transaksi di-input pada sesi ini.
                  </div>
                ) : (
                  sessionTransactions.map((item, index) => (
                    <div
                      key={item.id || index}
                      className="flex justify-between items-center p-2.5 bg-slate-50 border border-slate-200/60 rounded-xl text-xs"
                    >
                      <div>
                        <p className="font-bold text-slate-800">
                          {item.title || "Tanpa Judul"}
                        </p>
                        <p className="text-[10px] text-slate-400">
                          {item.category} • {item.date}
                        </p>
                      </div>
                      <span
                        className={`font-extrabold ${
                          item.type === "expense"
                            ? "text-rose-600"
                            : "text-emerald-600"
                        }`}
                      >
                        {item.type === "expense" ? "-" : "+"} Rp{" "}
                        {(Number(item.amount) || 0).toLocaleString("id-ID")}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* GRAND TOTAL SESI */}
            <div className="bg-slate-900 text-white p-3.5 rounded-xl space-y-1.5 shrink-0 mt-2">
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-400">
                  Total Pengeluaran (Sesi Ini):
                </span>
                <span className="font-bold text-rose-400">
                  - Rp {totalExpenseSession.toLocaleString("id-ID")}
                </span>
              </div>
              <div className="flex justify-between items-center text-xs border-t border-slate-800 pt-1.5">
                <span className="text-slate-400">
                  Total Pemasukan (Sesi Ini):
                </span>
                <span className="font-bold text-emerald-400">
                  + Rp {totalIncomeSession.toLocaleString("id-ID")}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex justify-end pt-3 border-t border-slate-100 shrink-0">
          <button
            type="button"
            onClick={handleCloseModal}
            className="px-5 py-2.5 bg-slate-800 hover:bg-slate-900 text-white text-xs font-bold rounded-xl shadow-sm"
          >
            Selesai & Tutup Modal
          </button>
        </div>
      </div>
    </div>
  );
}