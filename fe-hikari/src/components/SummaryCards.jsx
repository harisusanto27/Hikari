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

  // List opsi tahun dinamis dari data transaksi
  const rawYears = transactions.map((t) =>
    t.date ? Number(t.date.split("-")[0]) : currentDate.getFullYear(),
  );
  const years = Array.from(
    new Set([...rawYears, 2024, 2025, 2026, currentDate.getFullYear()]),
  ).sort((a, b) => b - a);

  // Filter transaksi berdasarkan bulan & tahun
  const filteredTransactions = transactions.filter((t) => {
    if (!t.date) return false;
    const [year, month] = t.date.split("-");
    return (
      Number(month) - 1 === Number(selectedMonth) &&
      Number(year) === Number(selectedYear)
    );
  });

  const incomeTx = filteredTransactions.filter((t) => t.type === "income");
  const expenseTx = filteredTransactions.filter((t) => t.type === "expense");

  const totalIncome = incomeTx.reduce(
    (acc, t) => acc + (Number(t.amount) || 0),
    0,
  );

  const totalExpense = expenseTx.reduce(
    (acc, t) => acc + (Number(t.amount) || 0),
    0,
  );

  // Dynamic HSL Generator (Tak terbatas jumlah kategori)
  const getCategoryBreakdown = (txList, total, type) => {
    if (total === 0 || txList.length === 0) return [];

    const grouped = txList.reduce((acc, t) => {
      const cat = t.category || "Lainnya";
      acc[cat] = (acc[cat] || 0) + (Number(t.amount) || 0);
      return acc;
    }, {});

    const baseHue = type === "income" ? 140 : 10;

    return Object.entries(grouped)
      .sort((a, b) => b[1] - a[1])
      .map(([category, amount], idx) => {
        const rawPct = (amount / total) * 100;

        let displayPct;
        if (rawPct > 0 && rawPct < 0.1) {
          displayPct = rawPct.toFixed(2);
        } else {
          displayPct = rawPct.toFixed(1);
        }

        const calculatedHue = Math.round((baseHue + idx * 137.5) % 360);
        const generatedColor = `hsl(${calculatedHue}, 70%, 45%)`;

        return {
          category,
          amount,
          percentage: displayPct,
          rawPercentage: rawPct,
          color: generatedColor,
        };
      });
  };

  const incomeBreakdown = getCategoryBreakdown(incomeTx, totalIncome, "income");
  const expenseBreakdown = getCategoryBreakdown(
    expenseTx,
    totalExpense,
    "expense",
  );

  return (
    <div className="space-y-5">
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

      {/* Grid 2 Card (Income & Expenses) - Proporsional */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Card Income */}
        <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm relative overflow-hidden space-y-4">
          <div className="w-1.5 h-full bg-emerald-500 absolute left-0 top-0"></div>
          <div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-0.5">
              TOTAL INCOME
            </p>
            <h4 className="text-2xl font-extrabold text-emerald-600 tracking-tight">
              + Rp {totalIncome.toLocaleString("id-ID")}
            </h4>
            <p className="text-[11px] text-slate-400 font-medium mt-0.5">
              {months[selectedMonth]} {selectedYear}
            </p>
          </div>

          {/* Section Pie Chart Income */}
          <div className="pt-3.5 border-t border-slate-100">
            <h5 className="text-xs font-bold text-slate-700 mb-3">
              Persentase Pemasukan per Kategori
            </h5>
            {incomeBreakdown.length === 0 ? (
              <div className="text-center py-8 text-xs text-slate-400 border border-dashed border-slate-200 rounded-xl">
                Belum ada pemasukan di periode ini.
              </div>
            ) : (
              <DoughnutChartWithLegend breakdown={incomeBreakdown} />
            )}
          </div>
        </div>

        {/* Card Expenses */}
        <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm relative overflow-hidden space-y-4">
          <div className="w-1.5 h-full bg-rose-500 absolute left-0 top-0"></div>
          <div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-0.5">
              TOTAL EXPENSES
            </p>
            <h4 className="text-2xl font-extrabold text-rose-600 tracking-tight">
              - Rp {totalExpense.toLocaleString("id-ID")}
            </h4>
            <p className="text-[11px] text-slate-400 font-medium mt-0.5">
              {months[selectedMonth]} {selectedYear}
            </p>
          </div>

          {/* Section Pie Chart Expense */}
          <div className="pt-3.5 border-t border-slate-100">
            <h5 className="text-xs font-bold text-slate-700 mb-3">
              Persentase Pengeluaran per Kategori
            </h5>
            {expenseBreakdown.length === 0 ? (
              <div className="text-center py-8 text-xs text-slate-400 border border-dashed border-slate-200 rounded-xl">
                Belum ada pengeluaran di periode ini.
              </div>
            ) : (
              <DoughnutChartWithLegend breakdown={expenseBreakdown} />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// Sub-komponen SVG Doughnut Chart + Legend Detail (Ukuran Proporsional w-36 h-36 & max-h-48)
function DoughnutChartWithLegend({ breakdown = [] }) {
  let cumulativePercent = 0;

  return (
    <div className="flex flex-col sm:flex-row items-center justify-between gap-5">
      {/* SVG Doughnut Chart - 144px (w-36 h-36) */}
      <div className="relative w-36 h-36 shrink-0 flex items-center justify-center">
        <svg viewBox="0 0 42 42" className="w-full h-full drop-shadow-sm">
          {breakdown.map((item, idx) => {
            const pct = item.rawPercentage;
            const strokeDasharray = `${pct} ${100 - pct}`;
            const strokeDashoffset = 25 - cumulativePercent;
            cumulativePercent += pct;

            return (
              <circle
                key={idx}
                cx="21"
                cy="21"
                r="15.91549430918954"
                fill="transparent"
                stroke={item.color}
                strokeWidth="5.8"
                strokeDasharray={strokeDasharray}
                strokeDashoffset={strokeDashoffset}
                className="transition-all duration-500 ease-out hover:opacity-90"
              />
            );
          })}
        </svg>
      </div>

      {/* Detail Kategori & Persentase (Max height 192px / max-h-48) */}
      <div className="flex-1 w-full space-y-2 max-h-48 overflow-y-auto pr-1">
        {breakdown.map((item, idx) => (
          <div
            key={idx}
            className="flex items-center justify-between text-xs bg-slate-50 hover:bg-slate-100/80 p-2.5 rounded-xl border border-slate-100 transition-colors"
          >
            <div className="flex items-center space-x-2 truncate pr-2">
              <span
                className="w-2.5 h-2.5 rounded-full shrink-0 shadow-sm"
                style={{ backgroundColor: item.color }}
              ></span>
              <span className="font-bold text-slate-700 truncate">
                {item.category}
              </span>
            </div>
            <div className="text-right shrink-0">
              <span className="font-extrabold text-slate-800 mr-1.5">
                {item.percentage}%
              </span>
              <span className="text-[10px] text-slate-400 font-medium">
                (Rp {item.amount.toLocaleString("id-ID")})
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
