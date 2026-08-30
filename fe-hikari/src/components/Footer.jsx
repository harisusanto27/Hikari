import React from "react";
import { Link, useLocation } from "react-router-dom";

export default function Footer({ onTraktirKopi }) {
  const location = useLocation();

  const handleDashboardClick = (e) => {
    if (location.pathname === "/") {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  return (
    <footer className="bg-slate-900 text-slate-300 mt-20 border-t border-slate-800">
      <div className="max-w-6xl mx-auto px-4 sm:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 pb-10 border-b border-slate-800">
          
          {/* Kolom 1: Brand & Description */}
          <div className="md:col-span-2 space-y-4">
            <div className="flex items-center space-x-2.5">
              <div className="w-8 h-8 bg-emerald-600 rounded-xl flex items-center justify-center text-white font-black text-sm shadow-sm">
                H
              </div>
              <div className="flex items-center space-x-1">
                <span className="text-base font-extrabold text-white tracking-tight">
                  Hikari
                </span>
                <span className="text-base font-extrabold text-emerald-400 tracking-tight">
                  Finance
                </span>
              </div>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed max-w-sm font-medium">
              Platform pencatatan keuangan pribadi yang cepat, terstruktur, dan transparan. Kelola alur kas harian hingga laporan tahunan dengan mudah.
            </p>

            {/* System Status & Security Badges */}
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <div className="flex items-center space-x-1.5 text-[11px] font-semibold text-emerald-400 bg-emerald-950/60 px-2.5 py-1 rounded-full border border-emerald-800/60">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                <span>Systems Operational</span>
              </div>
              <div className="flex items-center space-x-1 text-[11px] font-semibold text-slate-300 bg-slate-800 px-2.5 py-1 rounded-full border border-slate-700">
                <span>🔒 OAuth 2.0 Encrypted</span>
              </div>
            </div>
          </div>

          {/* Kolom 2: Quick Navigation */}
          <div className="space-y-3">
            <h4 className="text-xs font-extrabold text-white uppercase tracking-wider">
              Navigasi
            </h4>
            <ul className="space-y-2.5 text-xs font-medium text-slate-400">
              <li>
                <Link
                  to="/"
                  onClick={handleDashboardClick}
                  className="hover:text-emerald-400 transition-colors"
                >
                  Dashboard
                </Link>
              </li>
              <li>
                <Link
                  to="/history"
                  className="hover:text-emerald-400 transition-colors"
                >
                  Riwayat Transaksi
                </Link>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onTraktirKopi}
                  className="hover:text-amber-400 text-left transition-colors flex items-center space-x-1"
                >
                  <span>☕</span>
                  <span>Traktir Kopi</span>
                </button>
              </li>
            </ul>
          </div>

          {/* Kolom 3: Tech Stack */}
          <div className="space-y-3">
            <h4 className="text-xs font-extrabold text-white uppercase tracking-wider">
              Built With
            </h4>
            <div className="flex flex-wrap gap-1.5">
              <span className="px-2.5 py-1 bg-slate-800 border border-slate-700 rounded-md text-[10px] font-bold text-slate-300">
                React JS
              </span>
              <span className="px-2.5 py-1 bg-slate-800 border border-slate-700 rounded-md text-[10px] font-bold text-slate-300">
                Vite
              </span>
              <span className="px-2.5 py-1 bg-slate-800 border border-slate-700 rounded-md text-[10px] font-bold text-slate-300">
                Tailwind CSS
              </span>
              <span className="px-2.5 py-1 bg-slate-800 border border-slate-700 rounded-md text-[10px] font-bold text-slate-300">
                Express JS
              </span>
              <span className="px-2.5 py-1 bg-slate-800 border border-slate-700 rounded-md text-[10px] font-bold text-slate-300">
                Supabase
              </span>
            </div>
          </div>

        </div>

        {/* Bottom Bar: Copyright & Developer Credit */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 font-medium gap-3">
          <p>© 2026 Hikari Finance. All rights reserved.</p>
          <p className="flex items-center space-x-1">
            <span>Crafted with</span>
            <span className="text-rose-500">❤️</span>
            <span>& ☕ for better financial habits</span>
          </p>
        </div>
      </div>
    </footer>
  );
}