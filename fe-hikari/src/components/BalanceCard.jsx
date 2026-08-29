import React from "react";

export default function BalanceCard({
  totalBalance,
  onOpenModal,
  onScrollToSummary,
}) {
  return (
    <div className="bg-white border border-slate-200/80 rounded-2xl p-8 shadow-sm mb-6 text-center max-w-2xl mx-auto w-full">
      <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
        Your Balance
      </p>
      <h3 className="text-4xl sm:text-5xl font-extrabold text-slate-900 tracking-tight">
        Rp {totalBalance.toLocaleString("id-ID")}
      </h3>

      {/* Tombol Action (Rata Tengah) */}
      <div className="flex items-center justify-center gap-3 mt-8 pt-6 border-t border-slate-100">
        <button
          onClick={onOpenModal}
          className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-5 py-3 rounded-xl shadow-sm transition-all flex items-center space-x-1"
        >
          <span>+ Transaksi</span>
        </button>

        <button
          onClick={onScrollToSummary}
          className="bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold px-5 py-3 rounded-xl transition-all"
        >
          Lihat Summary ↓
        </button>
      </div>
    </div>
  );
}
