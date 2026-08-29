import React, { useState } from "react";

export default function AnnualReport({ transactions = [] }) {
  const currentDate = new Date();
  const [selectedYear, setSelectedYear] = useState(currentDate.getFullYear());

  const shortMonths = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "Mei",
    "Jun",
    "Jul",
    "Agu",
    "Sep",
    "Okt",
    "Nov",
    "Des",
  ];
  const years = [2024, 2025, 2026];

  // Akumulasi Data 12 Bulan
  const monthlyChartData = shortMonths.map((mName, mIdx) => {
    const txInMonth = transactions.filter((t) => {
      const txDate = new Date(t.date || Date.now());
      return (
        txDate.getMonth() === mIdx &&
        txDate.getFullYear() === Number(selectedYear)
      );
    });

    const inc = txInMonth
      .filter((t) => t.type === "income")
      .reduce((acc, t) => acc + t.amount, 0);
    const exp = txInMonth
      .filter((t) => t.type === "expense")
      .reduce((acc, t) => acc + t.amount, 0);

    return { month: mName, income: inc, expense: exp };
  });

  const maxAmount = Math.max(
    ...monthlyChartData.map((d) => Math.max(d.income, d.expense)),
    100000,
  );

  return (
    <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm space-y-6">
      {/* Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-slate-800 tracking-tight">
            Annual Report
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Grafik tren keuangan tahunan
          </p>
        </div>

        <div className="flex items-center space-x-3">
          {/* Filter Tahun */}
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

          {/* Indikator Warna */}
          <div className="flex items-center space-x-3 text-xs font-medium pl-2 border-l border-slate-200">
            <div className="flex items-center space-x-1">
              <span className="w-2.5 h-2.5 bg-emerald-500 rounded-sm"></span>
              <span className="text-slate-600">Income</span>
            </div>
            <div className="flex items-center space-x-1">
              <span className="w-2.5 h-2.5 bg-rose-500 rounded-sm"></span>
              <span className="text-slate-600">Expense</span>
            </div>
          </div>
        </div>
      </div>

      {/* Bar Chart Area */}
      <div className="h-48 pt-4 flex items-end justify-between gap-1 sm:gap-2 border-b border-slate-100">
        {monthlyChartData.map((data, idx) => {
          const incHeight = (data.income / maxAmount) * 100;
          const expHeight = (data.expense / maxAmount) * 100;

          return (
            <div
              key={idx}
              className="flex-1 flex flex-col items-center h-full justify-end group"
            >
              <div className="w-full flex justify-center items-end space-x-0.5 sm:space-x-1 h-full">
                {/* Bar Income */}
                <div
                  style={{
                    height: `${data.income > 0 ? Math.max(incHeight, 6) : 2}%`,
                  }}
                  className={`w-1.5 sm:w-2.5 rounded-t-sm transition-all duration-300 ${
                    data.income > 0
                      ? "bg-emerald-500 group-hover:bg-emerald-600"
                      : "bg-slate-100"
                  }`}
                  title={`Income ${data.month}: Rp ${data.income.toLocaleString("id-ID")}`}
                ></div>

                {/* Bar Expense */}
                <div
                  style={{
                    height: `${data.expense > 0 ? Math.max(expHeight, 6) : 2}%`,
                  }}
                  className={`w-1.5 sm:w-2.5 rounded-t-sm transition-all duration-300 ${
                    data.expense > 0
                      ? "bg-rose-500 group-hover:bg-rose-600"
                      : "bg-slate-100"
                  }`}
                  title={`Expense ${data.month}: Rp ${data.expense.toLocaleString("id-ID")}`}
                ></div>
              </div>

              <span className="text-[9px] sm:text-[10px] text-slate-400 mt-2 font-medium">
                {data.month}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
