import React from "react";
import { Link, NavLink, useLocation } from "react-router-dom";

export default function Navbar({ user, onLogout }) {
  const location = useLocation();

  // Handle Klik Home / Logo
  const handleHomeClick = () => {
    // Jika posisi user sudah ada di halaman Home (/), trigger scroll ke paling atas
    if (location.pathname === "/") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-slate-200/60 transition-all">
      <div className="max-w-6xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between">
        {/* Logo & Brand Name */}
        <Link
          to="/"
          onClick={handleHomeClick}
          className="flex items-center space-x-3 cursor-pointer group"
        >
          <div className="w-9 h-9 bg-slate-900 text-white font-extrabold rounded-xl flex items-center justify-center text-base shadow-sm group-hover:bg-emerald-600 transition-colors">
            H
          </div>
          <div>
            <h1 className="text-sm font-bold text-slate-800 leading-tight group-hover:text-emerald-600 transition-colors">
              Hikari{" "}
              <span className="text-emerald-600 font-semibold">Finance</span>
            </h1>
            <p className="text-[10px] text-slate-400 font-medium">
              Catatan Keuangan & Laporan
            </p>
          </div>
        </Link>

        {/* Menu Navigasi Desktop */}
        <nav className="hidden md:flex items-center space-x-1 text-xs font-semibold text-slate-600">
          <NavLink
            to="/"
            end
            onClick={handleHomeClick}
            className={({ isActive }) =>
              `px-3.5 py-2 rounded-xl transition-all ${
                isActive
                  ? "bg-slate-900 text-white font-bold"
                  : "hover:text-slate-900 hover:bg-slate-100/70"
              }`
            }
          >
            Home
          </NavLink>

          <NavLink
            to="/history"
            className={({ isActive }) =>
              `px-3.5 py-2 rounded-xl transition-all ${
                isActive
                  ? "bg-slate-900 text-white font-bold"
                  : "hover:text-slate-900 hover:bg-slate-100/70"
              }`
            }
          >
            Riwayat
          </NavLink>
        </nav>

        {/* Right Section: Traktir Kopi & Logout */}
        <div className="flex items-center space-x-3">
          <a
            href="#"
            className="bg-amber-50 hover:bg-amber-100/80 border border-amber-200 text-amber-800 text-xs font-bold px-3.5 py-1.5 rounded-full transition-all flex items-center space-x-1 shadow-sm"
          >
            <span>Traktir Kopi</span>
            <span>☕</span>
          </a>

          {/* Tombol Logout (Muncul jika user sudah login) */}
          {user && (
            <button
              onClick={onLogout}
              className="bg-slate-900 hover:bg-red-600 text-white text-xs font-bold px-3.5 py-1.5 rounded-full transition-all shadow-sm"
            >
              Logout
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
