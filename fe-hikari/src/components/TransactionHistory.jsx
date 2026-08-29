import React, { useState } from "react";

export default function TransactionHistory({
  transactions = [],
  onDeleteTransaction,
  onEditTransaction,
}) {
  const currentDate = new Date();
  const currentMonthStr = String(currentDate.getMonth() + 1).padStart(2, "0");
  const currentYearStr = String(currentDate.getFullYear());

  // Filter hanya Bulan & Tahun (Compact)
  const [filterMonth, setFilterMonth] = useState(currentMonthStr);
  const [filterYear, setFilterYear] = useState(currentYearStr);

  // State Edit Inline
  const [editingId, setEditingId] = useState(null);
  const [editTitle, setEditTitle] = useState("");
  const [editAmount, setEditAmount] = useState("");
  const [editCategory, setEditCategory] = useState("");

  const months = [
    { value: "01", label: "Januari" },
    { value: "02", label: "Februari" },
    { value: "03", label: "Maret" },
    { value: "04", label: "April" },
    { value: "05", label: "Mei" },
    { value: "06", label: "Juni" },
    { value: "07", label: "Juli" },
    { value: "08", label: "Agustus" },
    { value: "09", label: "September" },
    { value: "10", label: "Oktober" },
    { value: "11", label: "November" },
    { value: "12", label: "Desember" },
  ];

  const rawYears = transactions.map((t) =>
    t.date ? t.date.split("-")[0] : currentYearStr,
  );
  const availableYears = Array.from(
    new Set([...rawYears, currentYearStr]),
  ).sort((a, b) => b - a);

  // Filter Data Transaksi Berdasarkan Bulan & Tahun
  const filteredTransactions = transactions.filter((t) => {
    if (!t.date) return false;
    const [year, month] = t.date.split("-");
    const matchMonth = filterMonth === "all" || month === filterMonth;
    const matchYear = filterYear === "all" || year === filterYear;
    return matchMonth && matchYear;
  });

  // Grouping Berdasarkan Tanggal
  const groupedTransactions = filteredTransactions.reduce((acc, tx) => {
    const dateKey = tx.date;
    if (!acc[dateKey]) {
      acc[dateKey] = [];
    }
    acc[dateKey].push(tx);
    return acc;
  }, {});

  const sortedDates = Object.keys(groupedTransactions).sort(
    (a, b) => new Date(b) - new Date(a),
  );

  const formatDateIndo = (dateStr) => {
    if (!dateStr) return "";
    const options = { day: "numeric", month: "long", year: "numeric" };
    return new Date(dateStr).toLocaleDateString("id-ID", options);
  };

  const startEdit = (t) => {
    setEditingId(t.id);
    setEditTitle(t.title);
    setEditAmount(t.amount);
    setEditCategory(t.category || "Lainnya");
  };

  const saveEdit = (id) => {
    if (!editTitle || !editAmount) return;
    onEditTransaction(id, {
      title: editTitle.charAt(0).toUpperCase() + editTitle.slice(1),
      amount: Number(editAmount),
      category: editCategory,
    });
    setEditingId(null);
  };

  return (
    <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm space-y-6">
      {/* Header Section Clean (Filter Compact Sebelah Kanan) */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-slate-800 tracking-tight">
            Riwayat Transaksi
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Kelola dan tinjau semua aktivitas pencatatan uang lu
          </p>
        </div>

        {/* Compact Month & Year Filter (Match UI Monthly Report) */}
        <div className="flex items-center space-x-2 self-start sm:self-auto">
          <select
            value={filterMonth}
            onChange={(e) => setFilterMonth(e.target.value)}
            className="bg-slate-50 border border-slate-200 text-slate-700 text-xs font-semibold rounded-xl px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
          >
            <option value="all">Semua Bulan</option>
            {months.map((m) => (
              <option key={m.value} value={m.value}>
                {m.label}
              </option>
            ))}
          </select>

          <select
            value={filterYear}
            onChange={(e) => setFilterYear(e.target.value)}
            className="bg-slate-50 border border-slate-200 text-slate-700 text-xs font-semibold rounded-xl px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
          >
            <option value="all">Semua Tahun</option>
            {availableYears.map((yr) => (
              <option key={yr} value={yr}>
                {yr}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* List Transaksi Grouped By Date */}
      <div className="space-y-6">
        {sortedDates.length === 0 ? (
          <div className="text-center py-12 border border-dashed border-slate-200 rounded-2xl">
            <p className="text-xs text-slate-400">
              Tidak ada data transaksi di periode ini.
            </p>
          </div>
        ) : (
          sortedDates.map((dateStr) => {
            const dayItems = groupedTransactions[dateStr];

            // Hitung Subtotal Harian
            const dailyIncome = dayItems
              .filter((t) => t.type === "income")
              .reduce((acc, t) => acc + t.amount, 0);

            const dailyExpense = dayItems
              .filter((t) => t.type === "expense")
              .reduce((acc, t) => acc + t.amount, 0);

            return (
              <div key={dateStr} className="space-y-2">
                {/* Header Tanggal */}
                <div className="flex items-center space-x-2 px-1">
                  <span className="text-xs font-extrabold text-slate-700">
                    📅 {formatDateIndo(dateStr)}
                  </span>
                  <div className="flex-1 h-[1px] bg-slate-100"></div>
                </div>

                {/* List Transaksi */}
                <div className="space-y-2">
                  {dayItems.map((item) => (
                    <div
                      key={item.id}
                      className="flex flex-col sm:flex-row sm:items-center justify-between p-3.5 bg-slate-50/70 border border-slate-200/70 rounded-2xl hover:bg-slate-50 transition-all gap-3"
                    >
                      {editingId === item.id ? (
                        /* MODE EDIT INLINE */
                        <div className="flex-1 grid grid-cols-1 sm:grid-cols-3 gap-2 items-center">
                          <input
                            type="text"
                            value={editTitle}
                            onChange={(e) => setEditTitle(e.target.value)}
                            className="bg-white border border-slate-300 rounded-xl px-2.5 py-1 text-xs text-slate-800"
                          />
                          <input
                            type="number"
                            value={editAmount}
                            onChange={(e) => setEditAmount(e.target.value)}
                            className="bg-white border border-slate-300 rounded-xl px-2.5 py-1 text-xs text-slate-800 font-bold"
                          />
                          <div className="flex space-x-2">
                            <button
                              onClick={() => saveEdit(item.id)}
                              className="px-3 py-1 bg-emerald-600 text-white text-xs font-bold rounded-lg shadow-sm"
                            >
                              Simpan
                            </button>
                            <button
                              onClick={() => setEditingId(null)}
                              className="px-3 py-1 bg-slate-200 text-slate-600 text-xs font-semibold rounded-lg"
                            >
                              Batal
                            </button>
                          </div>
                        </div>
                      ) : (
                        /* MODE TAMPILAN NORMAL */
                        <>
                          <div className="flex items-center space-x-3">
                            <div
                              className={`w-3 h-3 rounded-full shrink-0 ${
                                item.type === "expense"
                                  ? "bg-rose-500"
                                  : "bg-emerald-500"
                              }`}
                            ></div>

                            <div>
                              <h4 className="text-sm font-extrabold text-slate-800">
                                {item.title}
                              </h4>
                              <p className="text-[11px] text-slate-400 font-medium">
                                {item.category || "Lainnya"}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center justify-between sm:justify-end space-x-4 border-t sm:border-t-0 border-slate-100 pt-2 sm:pt-0">
                            <span
                              className={`text-sm sm:text-base font-extrabold ${
                                item.type === "expense"
                                  ? "text-rose-600"
                                  : "text-emerald-600"
                              }`}
                            >
                              {item.type === "expense" ? "-" : "+"} Rp{" "}
                              {item.amount.toLocaleString("id-ID")}
                            </span>

                            <div className="flex items-center space-x-1">
                              <button
                                onClick={() => startEdit(item)}
                                className="p-1.5 text-slate-400 hover:text-emerald-600 transition-colors text-xs"
                                title="Edit transaksi"
                              >
                                ✏️
                              </button>
                              <button
                                onClick={() => onDeleteTransaction(item.id)}
                                className="p-1.5 text-slate-400 hover:text-rose-600 transition-colors text-xs"
                                title="Hapus transaksi"
                              >
                                🗑️
                              </button>
                            </div>
                          </div>
                        </>
                      )}
                    </div>
                  ))}
                </div>

                {/* Subtotal Harian (Footer Tiap Tanggal) */}
                <div className="flex items-center justify-end space-x-4 px-3 py-1.5 bg-slate-100/60 rounded-xl text-[11px] font-bold text-slate-500">
                  {dailyIncome > 0 && (
                    <span className="text-emerald-600">
                      Pemasukan: +Rp {dailyIncome.toLocaleString("id-ID")}
                    </span>
                  )}
                  {dailyExpense > 0 && (
                    <span className="text-rose-600">
                      Pengeluaran: -Rp {dailyExpense.toLocaleString("id-ID")}
                    </span>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
