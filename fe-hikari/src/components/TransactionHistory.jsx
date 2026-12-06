import React, { useState } from "react";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import * as XLSX from "xlsx";
import { supabase } from "../config/supabase";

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
  const [editDate, setEditDate] = useState("");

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

  // Label Periode untuk Nama File & Judul Laporan
  const getPeriodLabel = () => {
    const monthObj = months.find((m) => m.value === filterMonth);
    const monthText = filterMonth === "all" ? "Semua-Bulan" : monthObj?.label;
    const yearText = filterYear === "all" ? "Semua-Tahun" : filterYear;
    return `${monthText}_${yearText}`;
  };

  // Helper Ambil Identitas User Aktif
  const getUserIdentity = async () => {
    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      const supaUser = session?.user;
      if (supaUser) {
        const fullName =
          supaUser.user_metadata?.full_name ||
          supaUser.user_metadata?.name ||
          supaUser.email?.split("@")[0];
        return `${fullName} (${supaUser.email})`;
      }
    } catch {
      // Fallback ke localStorage
    }

    try {
      const savedUser = JSON.parse(localStorage.getItem("user") || "{}");
      if (savedUser.email) {
        const name = savedUser.name || savedUser.email.split("@")[0];
        return `${name} (${savedUser.email})`;
      }
    } catch {
      // Abaikan error parse
    }

    return "Pengguna Hikari Finance";
  };

  // Helper Hitung Statistik & Breakdown Kategori
  const calculateReportStats = () => {
    const sortedData = [...filteredTransactions].sort(
      (a, b) => new Date(a.date) - new Date(b.date),
    );

    const totalIncome = sortedData
      .filter((t) => t.type === "income")
      .reduce((acc, t) => acc + Number(t.amount), 0);

    const totalExpense = sortedData
      .filter((t) => t.type === "expense")
      .reduce((acc, t) => acc + Number(t.amount), 0);

    const netBalance = totalIncome - totalExpense;
    const savingsRate =
      totalIncome > 0
        ? (((totalIncome - totalExpense) / totalIncome) * 100).toFixed(1)
        : "0.0";

    // Hitung jumlah hari pembagi rata-rata pengeluaran
    let daysDivider = 30;
    if (filterMonth !== "all" && filterYear !== "all") {
      const yr = Number(filterYear);
      const mo = Number(filterMonth);
      const isCurrentMonth =
        yr === currentDate.getFullYear() && mo === currentDate.getMonth() + 1;
      daysDivider = isCurrentMonth
        ? Math.max(1, currentDate.getDate())
        : new Date(yr, mo, 0).getDate();
    } else {
      const uniqueDays = new Set(sortedData.map((t) => t.date)).size;
      daysDivider = Math.max(1, uniqueDays);
    }

    const avgDailyExpense = Math.round(totalExpense / daysDivider);

    // Breakdown Pengeluaran per Kategori
    const expenseMap = {};
    sortedData
      .filter((t) => t.type === "expense")
      .forEach((t) => {
        const cat = t.category || "Lainnya";
        if (!expenseMap[cat]) {
          expenseMap[cat] = { category: cat, count: 0, total: 0 };
        }
        expenseMap[cat].count += 1;
        expenseMap[cat].total += Number(t.amount);
      });

    const categoryBreakdown = Object.values(expenseMap)
      .sort((a, b) => b.total - a.total)
      .map((item) => ({
        ...item,
        percentage:
          totalExpense > 0
            ? ((item.total / totalExpense) * 100).toFixed(1)
            : "0.0",
      }));

    return {
      sortedData,
      totalIncome,
      totalExpense,
      netBalance,
      savingsRate,
      avgDailyExpense,
      daysDivider,
      categoryBreakdown,
    };
  };

  // EXPORT KE EXCEL (.xlsx - Multi Sheet)
  const handleExportExcel = async () => {
    if (filteredTransactions.length === 0) {
      alert("Tidak ada data transaksi pada periode ini untuk di-export.");
      return;
    }

    const userIdentity = await getUserIdentity();
    const {
      sortedData,
      totalIncome,
      totalExpense,
      netBalance,
      savingsRate,
      avgDailyExpense,
      categoryBreakdown,
    } = calculateReportStats();

    // Sheet 1: Rincian Transaksi
    const transactionRows = sortedData.map((t, index) => ({
      No: index + 1,
      Tanggal: t.date,
      Tipe: t.type === "income" ? "Pemasukan" : "Pengeluaran",
      Kategori: t.category || "Lainnya",
      Keterangan: t.title,
      Nominal: Number(t.amount),
    }));

    transactionRows.push({});
    transactionRows.push({
      Kategori: "Pemilik Akun",
      Keterangan: userIdentity,
    });
    transactionRows.push({
      Kategori: "TOTAL PEMASUKAN",
      Nominal: totalIncome,
    });
    transactionRows.push({
      Kategori: "TOTAL PENGELUARAN",
      Nominal: totalExpense,
    });
    transactionRows.push({
      Kategori: "SELISIH BERSIH (NET)",
      Nominal: netBalance,
    });
    transactionRows.push({
      Kategori: "SAVINGS RATE",
      Keterangan: `${savingsRate}%`,
    });
    transactionRows.push({
      Kategori: "RATA-RATA PENGELUARAN / HARI",
      Nominal: avgDailyExpense,
    });

    const wsTransactions = XLSX.utils.json_to_sheet(transactionRows);
    wsTransactions["!cols"] = [
      { wch: 5 },
      { wch: 14 },
      { wch: 14 },
      { wch: 24 },
      { wch: 32 },
      { wch: 18 },
    ];

    // Sheet 2: Ringkasan Pengeluaran per Kategori
    const categoryRows = categoryBreakdown.map((c, idx) => ({
      Peringkat: idx + 1,
      Kategori: c.category,
      "Jumlah Transaksi": c.count,
      "Total Pengeluaran": c.total,
      "Persentase (%)": `${c.percentage}%`,
    }));

    const wsCategories = XLSX.utils.json_to_sheet(
      categoryRows.length > 0
        ? categoryRows
        : [{ Keterangan: "Belum ada data pengeluaran di periode ini" }],
    );
    wsCategories["!cols"] = [
      { wch: 11 },
      { wch: 25 },
      { wch: 18 },
      { wch: 20 },
      { wch: 16 },
    ];

    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, wsTransactions, "Rincian Transaksi");
    XLSX.utils.book_append_sheet(workbook, wsCategories, "Ringkasan Kategori");
    XLSX.writeFile(workbook, `Hikari_Report_${getPeriodLabel()}.xlsx`);
  };

  // EXPORT KE PDF (.pdf - Executive Financial Report)
  const handleExportPDF = async () => {
    if (filteredTransactions.length === 0) {
      alert("Tidak ada data transaksi pada periode ini untuk di-export.");
      return;
    }

    const doc = new jsPDF();
    const userIdentity = await getUserIdentity();
    const {
      sortedData,
      totalIncome,
      totalExpense,
      netBalance,
      savingsRate,
      avgDailyExpense,
      daysDivider,
      categoryBreakdown,
    } = calculateReportStats();

    // 1. Header Banner Gelap Khas Hikari
    doc.setFillColor(15, 23, 42); // Slate-900
    doc.rect(0, 0, 210, 34, "F");

    doc.setTextColor(255, 255, 255);
    doc.setFontSize(15);
    doc.setFont("helvetica", "bold");
    doc.text("HIKARI FINANCE", 14, 14);

    doc.setTextColor(52, 211, 153); // Emerald-400
    doc.setFontSize(10);
    doc.text("MONTHLY FINANCIAL REPORT", 14, 21);

    doc.setTextColor(203, 213, 225); // Slate-300
    doc.setFontSize(8.5);
    doc.setFont("helvetica", "normal");
    doc.text(`Pemilik Akun: ${userIdentity}`, 14, 28);

    // Info Periode & Tanggal Cetak di Kanan Header
    doc.setTextColor(255, 255, 255);
    doc.setFont("helvetica", "bold");
    doc.text(
      `Periode: ${getPeriodLabel().replace("_", " ")}`,
      196,
      14,
      { align: "right" },
    );
    doc.setFont("helvetica", "normal");
    doc.setTextColor(203, 213, 225);
    doc.text(
      `Dicetak: ${new Date().toLocaleDateString("id-ID", {
        day: "numeric",
        month: "long",
        year: "numeric",
      })}`,
      196,
      21,
      { align: "right" },
    );

    // 2. Tiga Kartu Ringkasan (Summary Cards)
    const cardY = 40;
    const cardWidth = 58;
    const cardHeight = 20;

    // Card 1: Pemasukan (Hijau Lembut)
    doc.setFillColor(236, 253, 245);
    doc.setDrawColor(167, 243, 208);
    doc.roundedRect(14, cardY, cardWidth, cardHeight, 2.5, 2.5, "FD");
    doc.setFontSize(7.5);
    doc.setTextColor(5, 150, 105);
    doc.setFont("helvetica", "bold");
    doc.text("TOTAL PEMASUKAN", 18, cardY + 7);
    doc.setFontSize(10);
    doc.text(`+Rp ${totalIncome.toLocaleString("id-ID")}`, 18, cardY + 14.5);

    // Card 2: Pengeluaran (Merah Lembut)
    doc.setFillColor(255, 241, 242);
    doc.setDrawColor(254, 205, 211);
    doc.roundedRect(76, cardY, cardWidth, cardHeight, 2.5, 2.5, "FD");
    doc.setFontSize(7.5);
    doc.setTextColor(225, 29, 72);
    doc.setFont("helvetica", "bold");
    doc.text("TOTAL PENGELUARAN", 80, cardY + 7);
    doc.setFontSize(10);
    doc.text(`-Rp ${totalExpense.toLocaleString("id-ID")}`, 80, cardY + 14.5);

    // Card 3: Selisih Bersih (Slate Lembut)
    doc.setFillColor(248, 250, 252);
    doc.setDrawColor(203, 213, 225);
    doc.roundedRect(138, cardY, cardWidth, cardHeight, 2.5, 2.5, "FD");
    doc.setFontSize(7.5);
    doc.setTextColor(71, 85, 105);
    doc.setFont("helvetica", "bold");
    doc.text("SELISIH BERSIH (NET)", 142, cardY + 7);
    doc.setFontSize(10);
    doc.setTextColor(
      netBalance >= 0 ? 5 : 225,
      netBalance >= 0 ? 150 : 29,
      netBalance >= 0 ? 105 : 72,
    );
    doc.text(
      `${netBalance >= 0 ? "+" : "-"}Rp ${Math.abs(netBalance).toLocaleString(
        "id-ID",
      )}`,
      142,
      cardY + 14.5,
    );

    // Baris Indikator Kesehatan Arus Kas
    doc.setFontSize(8.5);
    doc.setTextColor(71, 85, 105);
    doc.setFont("helvetica", "normal");
    doc.text(
      `Savings Rate: ${savingsRate}%   |   Rata-rata Pengeluaran: Rp ${avgDailyExpense.toLocaleString(
        "id-ID",
      )}/hari (basis ${daysDivider} hari)`,
      14,
      67,
    );

    let currentY = 74;

    // 3. Tabel Breakdown Pengeluaran per Kategori
    if (categoryBreakdown.length > 0) {
      doc.setFontSize(10);
      doc.setFont("helvetica", "bold");
      doc.setTextColor(30, 41, 59);
      doc.text("Ringkasan Pengeluaran per Kategori", 14, currentY);

      autoTable(doc, {
        startY: currentY + 3,
        head: [["No", "Kategori", "Transaksi", "Total Pengeluaran", "Porsi"]],
        body: categoryBreakdown.map((c, idx) => [
          idx + 1,
          c.category,
          `${c.count}x`,
          `Rp ${c.total.toLocaleString("id-ID")}`,
          `${c.percentage}%`,
        ]),
        theme: "grid",
        headStyles: {
          fillColor: [51, 65, 85], // Slate-700
          textColor: [255, 255, 255],
          fontStyle: "bold",
          fontSize: 8,
        },
        bodyStyles: {
          fontSize: 8,
          textColor: [30, 41, 59],
        },
        columnStyles: {
          0: { cellWidth: 10, halign: "center" },
          2: { cellWidth: 22, halign: "center" },
          3: { halign: "right", fontStyle: "bold" },
          4: { cellWidth: 20, halign: "right" },
        },
      });

      currentY = doc.lastAutoTable.finalY + 9;
    }

    // 4. Tabel Rincian Semua Transaksi
    doc.setFontSize(10);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(30, 41, 59);
    doc.text("Rincian Transaksi", 14, currentY);

    const tableRows = sortedData.map((t, index) => [
      index + 1,
      formatDateIndo(t.date),
      t.category || "Lainnya",
      t.title,
      t.type === "income" ? "Pemasukan" : "Pengeluaran",
      `${t.type === "expense" ? "-" : "+"} Rp ${Number(t.amount).toLocaleString(
        "id-ID",
      )}`,
    ]);

    autoTable(doc, {
      startY: currentY + 3,
      head: [["No", "Tanggal", "Kategori", "Keterangan", "Tipe", "Nominal"]],
      body: tableRows,
      theme: "grid",
      headStyles: {
        fillColor: [15, 23, 42], // Slate-900
        textColor: [255, 255, 255],
        fontStyle: "bold",
        fontSize: 8,
      },
      bodyStyles: {
        fontSize: 8,
        textColor: [30, 41, 59],
      },
      alternateRowStyles: {
        fillColor: [248, 250, 252],
      },
      columnStyles: {
        0: { cellWidth: 10, halign: "center" },
        5: { halign: "right", fontStyle: "bold" },
      },
      didParseCell: (data) => {
        if (data.section === "body" && data.column.index === 5) {
          const val = String(data.cell.raw || "");
          if (val.startsWith("+")) {
            data.cell.styles.textColor = [5, 150, 105]; // Hijau Emerald
          } else if (val.startsWith("-")) {
            data.cell.styles.textColor = [225, 29, 72]; // Merah Rose
          }
        }
      },
    });

    // 5. Footer & Nomor Halaman di Setiap Halaman
    const totalPages = doc.internal.getNumberOfPages();
    for (let i = 1; i <= totalPages; i++) {
      doc.setPage(i);
      doc.setFontSize(7.5);
      doc.setTextColor(148, 163, 184);
      doc.text(
        "Generated by Hikari Finance — Catatan Keuangan & Laporan",
        14,
        290,
      );
      doc.text(`Halaman ${i} dari ${totalPages}`, 196, 290, {
        align: "right",
      });
    }

    doc.save(`Hikari_Report_${getPeriodLabel()}.pdf`);
  };

  const startEdit = (t) => {
    setEditingId(t.id);
    setEditTitle(t.title);
    setEditAmount(t.amount);
    setEditCategory(t.category || "Lainnya");
    setEditDate(t.date || "");
  };

  const saveEdit = (id) => {
    if (!editTitle || !editAmount || !editDate) return;
    onEditTransaction(id, {
      title: editTitle.charAt(0).toUpperCase() + editTitle.slice(1),
      amount: Number(editAmount),
      category: editCategory,
      date: editDate,
    });
    setEditingId(null);
  };

  return (
    <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm space-y-6">
      {/* Header Section Clean (Filter + Tombol Export Sebelah Kanan) */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-100 pb-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-slate-800 tracking-tight">
            Riwayat Transaksi
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Kelola dan tinjau semua aktivitas pencatatan uang lu
          </p>
        </div>

        {/* Filter Bulan/Tahun + Tombol Export PDF & Excel */}
        <div className="flex flex-wrap items-center gap-2 self-start lg:self-auto">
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

          <button
            onClick={handleExportPDF}
            className="bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200/80 text-xs font-bold rounded-xl px-3 py-1.5 transition-all flex items-center gap-1.5 cursor-pointer"
            title="Download laporan bulanan format PDF"
          >
            <span>📄</span>
            <span>Export PDF</span>
          </button>

          <button
            onClick={handleExportExcel}
            className="bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200/80 text-xs font-bold rounded-xl px-3 py-1.5 transition-all flex items-center gap-1.5 cursor-pointer"
            title="Download laporan bulanan format Excel"
          >
            <span>📊</span>
            <span>Export Excel</span>
          </button>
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
                        <div className="flex-1 grid grid-cols-1 sm:grid-cols-4 gap-2 items-center">
                          <input
                            type="date"
                            value={editDate}
                            onChange={(e) => setEditDate(e.target.value)}
                            className="bg-white border border-slate-300 rounded-xl px-2.5 py-1 text-xs text-slate-800 font-medium"
                          />
                          <input
                            type="text"
                            value={editTitle}
                            onChange={(e) => setEditTitle(e.target.value)}
                            placeholder="Keterangan"
                            className="bg-white border border-slate-300 rounded-xl px-2.5 py-1 text-xs text-slate-800"
                          />
                          <input
                            type="number"
                            value={editAmount}
                            onChange={(e) => setEditAmount(e.target.value)}
                            placeholder="Nominal"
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
                                {item.category || "Lainnya"}
                              </h4>
                              <p className="text-[11px] text-slate-400 font-medium">
                                {item.title}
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