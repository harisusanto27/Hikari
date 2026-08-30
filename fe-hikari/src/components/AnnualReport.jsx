import React, { useState } from "react";

export default function AnnualReport({ transactions = [] }) {
  const currentDate = new Date();
  const [selectedYear, setSelectedYear] = useState(currentDate.getFullYear());
  const [hoveredIndex, setHoveredIndex] = useState(null);

  const monthsShort = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ];

  // Ambil daftar tahun dinamis dari data transaksi
  const rawYears = transactions.map((t) =>
    t.date ? Number(t.date.split("-")[0]) : currentDate.getFullYear(),
  );
  const years = Array.from(
    new Set([...rawYears, 2024, 2025, 2026, currentDate.getFullYear()]),
  ).sort((a, b) => b - a);

  // Helper Format Sumbu Y Profesional (Standar Rupiah IDR)
  const formatYLabel = (val) => {
    if (val === 0) return "0";
    if (val >= 1000000000) return `${(val / 1000000000).toFixed(1)} Miliar`;
    if (val >= 1000000) return `${(val / 1000000).toFixed(1)} Jt`;
    if (val >= 1000) return `${(val / 1000).toFixed(0)} rb`;
    return val.toString();
  };

  // Kalkulasi total Income & Expense per bulan (0 - 11)
  const monthlyData = Array.from({ length: 12 }, (_, i) => {
    const monthTx = transactions.filter((t) => {
      if (!t.date) return false;
      const [year, month] = t.date.split("-");
      return Number(year) === Number(selectedYear) && Number(month) - 1 === i;
    });

    const income = monthTx
      .filter((t) => t.type === "income")
      .reduce((acc, t) => acc + (Number(t.amount) || 0), 0);

    const expense = monthTx
      .filter((t) => t.type === "expense")
      .reduce((acc, t) => acc + (Number(t.amount) || 0), 0);

    return {
      monthLabel: monthsShort[i],
      income,
      expense,
      hasData: income > 0 || expense > 0,
    };
  });

  const activeIndices = monthlyData
    .map((d, idx) => (d.hasData ? idx : null))
    .filter((idx) => idx !== null);

  const hasAnyData = activeIndices.length > 0;
  const firstActiveIndex = hasAnyData ? activeIndices[0] : -1;
  const lastActiveIndex = hasAnyData
    ? activeIndices[activeIndices.length - 1]
    : -1;

  const maxVal = Math.max(
    ...monthlyData.map((d) => Math.max(d.income, d.expense)),
    100000,
  );

  const svgWidth = 800;
  const svgHeight = 260;
  const paddingLeft = 65;
  const paddingRight = 30;
  const paddingTop = 35;
  const paddingBottom = 40;

  const chartWidth = svgWidth - paddingLeft - paddingRight;
  const chartHeight = svgHeight - paddingTop - paddingBottom;
  const xStep = chartWidth / 11;

  const getPointY = (val) => {
    return svgHeight - paddingBottom - (val / maxVal) * chartHeight;
  };

  const allPoints = monthlyData.map((d, i) => ({
    x: paddingLeft + i * xStep,
    yIncome: getPointY(d.income),
    yExpense: getPointY(d.expense),
  }));

  const generateSmoothPath = (points, key) => {
    if (points.length === 0 || points.length === 1) return "";

    return points.reduce((acc, p, i, a) => {
      if (i === 0) return `M ${p.x} ${p[key]}`;

      const prev = a[i - 1];
      const cp1X = prev.x + (p.x - prev.x) / 2;
      const cp1Y = prev[key];
      const cp2X = prev.x + (p.x - prev.x) / 2;
      const cp2Y = p[key];

      return `${acc} C ${cp1X} ${cp1Y}, ${cp2X} ${cp2Y}, ${p.x} ${p[key]}`;
    }, "");
  };

  const activePoints = hasAnyData
    ? allPoints.slice(firstActiveIndex, lastActiveIndex + 1)
    : [];

  const incomePathD = generateSmoothPath(activePoints, "yIncome");
  const expensePathD = generateSmoothPath(activePoints, "yExpense");

  const generateAreaPath = (pathD, points) => {
    if (!pathD || points.length < 2) return "";
    const firstP = points[0];
    const lastP = points[points.length - 1];
    const yZero = svgHeight - paddingBottom;
    return `${pathD} L ${lastP.x} ${yZero} L ${firstP.x} ${yZero} Z`;
  };

  const incomeAreaD = generateAreaPath(incomePathD, activePoints);
  const expenseAreaD = generateAreaPath(expensePathD, activePoints);

  const yGridLines = [0, 0.33, 0.66, 1].map((ratio) => {
    const val = maxVal * ratio;
    const y = svgHeight - paddingBottom - ratio * chartHeight;
    return { val, y };
  });

  return (
    <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm space-y-6 relative overflow-visible">
      {/* Header Section */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-slate-800 tracking-tight">
            Annual Report
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Annual cash flow & financial trends
          </p>
        </div>

        <div className="flex items-center space-x-4">
          {/* Legend */}
          <div className="flex items-center space-x-3 text-xs font-semibold">
            <div className="flex items-center space-x-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
              <span className="text-slate-600">Income</span>
            </div>
            <div className="flex items-center space-x-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500"></span>
              <span className="text-slate-600">Expenses</span>
            </div>
          </div>

          {/* Filter Tahun */}
          <select
            value={selectedYear}
            onChange={(e) => setSelectedYear(Number(e.target.value))}
            className="bg-slate-50 border border-slate-200 text-slate-700 text-xs font-semibold rounded-xl px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
          >
            {years.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Container SVG Line Chart */}
      <div className="relative w-full overflow-x-auto">
        <svg
          viewBox={`0 0 ${svgWidth} ${svgHeight}`}
          className="w-full h-auto min-w-[600px] select-none"
        >
          <defs>
            <linearGradient id="incomeGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#10b981" stopOpacity="0.2" />
              <stop offset="100%" stopColor="#10b981" stopOpacity="0.0" />
            </linearGradient>
            <linearGradient id="expenseGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#f43f5e" stopOpacity="0.15" />
              <stop offset="100%" stopColor="#f43f5e" stopOpacity="0.0" />
            </linearGradient>
          </defs>

          {/* Garis Grid Horizontal & Label Sumbu Y (Format IDR Jt / rb) */}
          {yGridLines.map((grid, idx) => (
            <g key={idx}>
              <line
                x1={paddingLeft}
                y1={grid.y}
                x2={svgWidth - paddingRight}
                y2={grid.y}
                stroke="#f1f5f9"
                strokeWidth="1.5"
                strokeDasharray={idx === 0 ? "0" : "4 4"}
              />
              <text
                x={paddingLeft - 10}
                y={grid.y + 4}
                textAnchor="end"
                className="text-[10px] fill-slate-400 font-semibold"
              >
                {formatYLabel(grid.val)}
              </text>
            </g>
          ))}

          {/* Label Bulan X-Axis */}
          {monthlyData.map((d, i) => {
            const x = allPoints[i].x;
            const isHovered = hoveredIndex === i;
            return (
              <g key={i}>
                <text
                  x={x}
                  y={svgHeight - 12}
                  textAnchor="middle"
                  className={`text-[11px] font-semibold transition-colors ${
                    isHovered
                      ? "fill-emerald-600 font-bold"
                      : d.hasData
                        ? "fill-slate-700"
                        : "fill-slate-300"
                  }`}
                >
                  {d.monthLabel}
                </text>
              </g>
            );
          })}

          {/* Area Gradient dibawah kurva */}
          {activePoints.length > 1 && (
            <>
              <path d={incomeAreaD} fill="url(#incomeGrad)" />
              <path d={expenseAreaD} fill="url(#expenseGrad)" />
            </>
          )}

          {/* Garis Tren Smooth */}
          {activePoints.length > 1 && (
            <>
              <path
                d={incomePathD}
                fill="none"
                stroke="#10b981"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="transition-all duration-300"
              />
              <path
                d={expensePathD}
                fill="none"
                stroke="#f43f5e"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="transition-all duration-300"
              />
            </>
          )}

          {/* Render Titik Lingkaran & Hitbox */}
          {monthlyData.map((d, i) => {
            const pInc = allPoints[i];
            const isHovered = hoveredIndex === i;

            return (
              <g key={i}>
                {/* Garis Vertikal Penanda Hover */}
                {isHovered && d.hasData && (
                  <line
                    x1={pInc.x}
                    y1={paddingTop}
                    x2={pInc.x}
                    y2={svgHeight - paddingBottom}
                    stroke="#cbd5e1"
                    strokeWidth="1.5"
                    strokeDasharray="3 3"
                  />
                )}

                {/* Titik Income */}
                {d.income > 0 && (
                  <circle
                    cx={pInc.x}
                    cy={pInc.yIncome}
                    r={isHovered ? "6" : "4.5"}
                    fill="#10b981"
                    stroke="#ffffff"
                    strokeWidth="2.5"
                    className="transition-all duration-200 cursor-pointer drop-shadow-sm"
                  />
                )}

                {/* Titik Expenses */}
                {d.expense > 0 && (
                  <circle
                    cx={pInc.x}
                    cy={pInc.yExpense}
                    r={isHovered ? "6" : "4.5"}
                    fill="#f43f5e"
                    stroke="#ffffff"
                    strokeWidth="2.5"
                    className="transition-all duration-200 cursor-pointer drop-shadow-sm"
                  />
                )}

                {/* Overlay Hitbox Deteksi Hover */}
                <rect
                  x={pInc.x - xStep / 2}
                  y={paddingTop}
                  width={xStep}
                  height={chartHeight}
                  fill="transparent"
                  className="cursor-pointer"
                  onMouseEnter={() => setHoveredIndex(i)}
                  onMouseLeave={() => setHoveredIndex(null)}
                />
              </g>
            );
          })}
        </svg>

        {/* Empty State */}
        {!hasAnyData && (
          <div className="absolute inset-0 flex items-center justify-center bg-white/60 backdrop-blur-[1px]">
            <p className="text-xs text-slate-400 border border-dashed border-slate-200 px-4 py-2 rounded-xl">
              No transaction records found for {selectedYear}
            </p>
          </div>
        )}

        {/* Hover Tooltip Overlay */}
        {hoveredIndex !== null && monthlyData[hoveredIndex].hasData && (
          <div
            className="absolute z-30 bg-slate-900/95 text-white p-3 rounded-xl shadow-2xl text-xs space-y-1.5 pointer-events-none transition-all duration-150 transform -translate-x-1/2 min-w-[160px] border border-slate-700/50 backdrop-blur-md"
            style={{
              left: `${
                ((paddingLeft + hoveredIndex * xStep) / svgWidth) * 100
              }%`,
              top: `${Math.max(
                10,
                (Math.min(
                  allPoints[hoveredIndex].yIncome,
                  allPoints[hoveredIndex].yExpense,
                ) /
                  svgHeight) *
                  100 -
                  28,
              )}%`,
            }}
          >
            <p className="font-bold text-slate-300 border-b border-slate-700/80 pb-1 text-[11px]">
              {monthlyData[hoveredIndex].monthLabel} {selectedYear}
            </p>
            <div className="flex justify-between items-center space-x-3">
              <span className="text-emerald-400 font-semibold flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                Income
              </span>
              <span className="font-extrabold text-white">
                + Rp {monthlyData[hoveredIndex].income.toLocaleString("id-ID")}
              </span>
            </div>
            <div className="flex justify-between items-center space-x-3">
              <span className="text-rose-400 font-semibold flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-rose-400"></span>
                Expenses
              </span>
              <span className="font-extrabold text-white">
                - Rp {monthlyData[hoveredIndex].expense.toLocaleString("id-ID")}
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
