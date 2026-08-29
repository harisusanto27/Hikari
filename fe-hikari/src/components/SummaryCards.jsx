import React, { useState } from "react";

export default function SummaryCards({ transactions = [] }) {
  const currentDate = new Date();

  const [selectedMonth, setSelectedMonth] = useState(currentDate.getMonth());
  const [selectedYear, setSelectedYear] = useState(currentDate.getFullYear());

  const months = [
    "Januari",
    "Februari",
    "Maret",
    "April",
    "Mei",
    "Juni",
    "Juli",
    "Agustus",
    "September",
    "Oktober",
    "November",
    "Desember",
  ];
  const years = [2024, 2025, 2026];

  const filteredTransactions = transactions.filter((t) => {
    const txDate = new Date(t.date || Date.now());
    return (
      txDate.getMonth() === Number(selectedMonth) &&
      txDate.getFullYear() === Number(selectedYear)
    );
  });

  const totalIncome = filteredTransactions
    .filter((t) => t.type === "income")
    .reduce((acc, t) => acc + t.amount, 0);

  const totalExpense = filteredTransactions
    .filter((t) => t.type === "expense")
    .reduce((acc, t) => acc + t.amount, 0);

  return (
    <div className="space-y-4">
      {/* Header Section (Monthly Report) */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white border border-slate-200/80 p-5 rounded-2xl shadow-sm">
        <div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-slate-800 tracking-tight">
            Monthly Report
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Filter berdasarkan periode transaksi
          </p>
        </div>

        {/* Dropdown Filter */}
        <div className="flex items-center space-x-2">
          <select
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(Number(e.target.value))}
            className="bg-slate-50 border border-slate-200 text-slate-700 text-xs font-semibold rounded-xl px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
          >
            {months.map((month, index) => (
              <option key={index} value={index}>
                {month}
              </option>
            ))}
          </select>

          <select
            value={selectedYear}
            onChange={(e) => setSelectedYear(Number(e.target.value))}
            className="bg-slate-50 border border-slate-200 text-slate-700 text-xs font-semibold rounded-xl px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
          >
            {years.map((year) => (
              <option key={year} value={year}>
                {year}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Grid 2 Card (Income & Expenses) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Card Income */}
        <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm relative overflow-hidden">
          <div className="w-1.5 h-full bg-emerald-500 absolute left-0 top-0"></div>
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">
            Total Income
          </p>
          <h4 className="text-2xl font-extrabold text-emerald-600 tracking-tight">
            + Rp {totalIncome.toLocaleString("id-ID")}
          </h4>
          <p className="text-[10px] text-slate-400 mt-2">
            {months[selectedMonth]} {selectedYear}
          </p>
        </div>

        {/* Card Expenses */}
        <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm relative overflow-hidden">
          <div className="w-1.5 h-full bg-rose-500 absolute left-0 top-0"></div>
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">
            Total Expenses
          </p>
          <h4 className="text-2xl font-extrabold text-rose-600 tracking-tight">
            - Rp {totalExpense.toLocaleString("id-ID")}
          </h4>
          <p className="text-[10px] text-slate-400 mt-2">
            {months[selectedMonth]} {selectedYear}
          </p>
        </div>
      </div>
    </div>
  );
}
