import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";

export default function Navbar({ user, onLogout }) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const location = useLocation();

  const isActive = (path) => location.pathname === path;

  const navigate = useNavigate();

  // Handler klik logo: Refresh halaman & kembali ke Section 1 Dashboard
  const handleLogoClick = (e) => {
    e.preventDefault();
    if (location.pathname === "/") {
      window.scrollTo({ top: 0, behavior: "smooth" });
      window.location.reload();
    } else {
      window.location.href = "/";
    }
  };

  // Handler klik Dashboard: Scroll halus ke atas jika sudah berada di Dashboard
  const handleDashboardClick = (e) => {
    if (location.pathname === "/") {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: "smooth" });
      setIsMobileMenuOpen(false);
    }
  };

  // Placeholder handler untuk integrasi Midtrans QRIS nantinya
  const handleTraktirKopi = () => {
    navigate("/traktir");
  };

  return (
    <nav className="bg-white/90 backdrop-blur-md border-b border-slate-200/80 sticky top-0 z-50 relative">
      <div className="max-w-6xl mx-auto px-4 sm:px-8">
        <div className="flex justify-between items-center h-16">
          {/* LOGO */}
          <a
            href="/"
            onClick={handleLogoClick}
            className="flex items-center space-x-2.5 group cursor-pointer"
          >
            <div className="w-9 h-9 bg-slate-900 rounded-xl flex items-center justify-center text-white font-black text-base shadow-sm group-hover:bg-emerald-600 transition-colors">
              H
            </div>
            <div>
              <div className="flex items-center space-x-1">
                <span className="text-sm font-bold text-slate-800 tracking-tight">
                  Hikari
                </span>
                <span className="text-sm font-bold text-emerald-600 tracking-tight">
                  Finance
                </span>
              </div>
              <p className="text-[10px] text-slate-400 font-medium leading-none">
                Catatan Keuangan & Laporan
              </p>
            </div>
          </a>

          {/* DESKTOP MENU (Layar Besar) */}
          <div className="hidden md:flex items-center space-x-7">
            {/* Navigasi Utama */}
            <Link
              to="/"
              onClick={handleDashboardClick}
              className={`text-sm font-bold transition-colors ${
                isActive("/")
                  ? "text-emerald-600"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Dashboard
            </Link>
            <Link
              to="/history"
              className={`text-sm font-bold transition-colors ${
                isActive("/history")
                  ? "text-emerald-600"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Riwayat Transaksi
            </Link>

            {/* Tombol Aksi Kanan (Traktir Kopi & Keluar) */}
            <div className="flex items-center space-x-3.5 pl-5 border-l border-slate-200">
              <button
                onClick={handleTraktirKopi}
                type="button"
                className="inline-flex items-center space-x-1 px-3 py-1.5 text-xs font-bold text-amber-800 bg-amber-50 hover:bg-amber-100/80 border border-amber-200/80 rounded-xl transition-all shadow-sm active:scale-95"
              >
                <span>☕</span>
                <span>Traktir Kopi</span>
              </button>

              <button
                onClick={onLogout}
                className="px-3.5 py-1.5 text-sm font-bold text-rose-600 bg-rose-50 hover:bg-rose-100 rounded-lg transition-all"
              >
                Keluar
              </button>
            </div>
          </div>

          {/* HAMBURGER BUTTON (Mobile & Tablet) */}
          <div className="flex md:hidden items-center space-x-2">
            <button
              onClick={handleTraktirKopi}
              type="button"
              className="px-2.5 py-1.5 text-xs font-bold text-amber-800 bg-amber-50 hover:bg-amber-100 border border-amber-200/80 rounded-lg shadow-sm"
            >
              ☕ Kopi
            </button>

            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              type="button"
              className="text-slate-600 hover:text-slate-900 focus:outline-none p-2 rounded-lg bg-slate-100/80"
            >
              <svg
                className="h-6 w-6"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                {isMobileMenuOpen ? (
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M6 18L18 6M6 6l12 12"
                  />
                ) : (
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M4 6h16M4 12h16M4 18h16"
                  />
                )}
              </svg>
            </button>
          </div>
        </div>
      </div>

      {/* MOBILE & TABLET MENU DROPDOWN */}
      {isMobileMenuOpen && (
        <div className="md:hidden absolute top-full left-0 right-0 bg-white border-b border-slate-200/80 shadow-lg px-4 pt-2 pb-4 space-y-2.5 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
          <Link
            to="/"
            onClick={handleDashboardClick}
            className={`block px-3.5 py-2.5 rounded-xl text-sm font-bold ${
              isActive("/")
                ? "bg-emerald-50 text-emerald-700"
                : "text-slate-600 hover:bg-slate-50"
            }`}
          >
            Dashboard
          </Link>
          <Link
            to="/history"
            onClick={() => setIsMobileMenuOpen(false)}
            className={`block px-3.5 py-2.5 rounded-xl text-sm font-bold ${
              isActive("/history")
                ? "bg-emerald-50 text-emerald-700"
                : "text-slate-600 hover:bg-slate-50"
            }`}
          >
            Riwayat Transaksi
          </Link>

          <button
            onClick={() => {
              setIsMobileMenuOpen(false);
              handleTraktirKopi();
            }}
            type="button"
            className="flex items-center justify-center space-x-1.5 w-full py-2 text-xs font-bold text-amber-800 bg-amber-50 hover:bg-amber-100 border border-amber-200/80 rounded-xl"
          >
            <span>☕</span>
            <span>Traktir Kopi</span>
          </button>

          <div className="pt-2.5 border-t border-slate-100 flex items-center justify-end px-3">
            <button
              onClick={() => {
                setIsMobileMenuOpen(false);
                onLogout();
              }}
              className="w-full py-2 text-sm font-bold text-rose-600 bg-rose-50 hover:bg-rose-100 rounded-xl transition-all text-center"
            >
              Keluar
            </button>
          </div>
        </div>
      )}
    </nav>
  );
}
