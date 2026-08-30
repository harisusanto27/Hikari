import React, { useState, useEffect } from "react";
import { Routes, Route, useLocation } from "react-router-dom";
import Login from "./components/Login";
import Navbar from "./components/Navbar";
import HeroGreeting from "./components/HeroGreeting";
import BalanceCard from "./components/BalanceCard";
import SummaryCards from "./components/SummaryCards";
import AnnualReport from "./components/AnnualReport";
import TransactionHistory from "./components/TransactionHistory";
import TransactionModal from "./components/TransactionModal";
import { supabase } from "./config/supabase";
import API from "./api/axios";

export default function App() {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [customCategories, setCustomCategories] = useState([]);
  const location = useLocation();

  // Cek Autentikasi (LocalStorage & Sesi Supabase Google OAuth)
  useEffect(() => {
    const checkAuth = async () => {
      const savedUser = localStorage.getItem("user");
      const token = localStorage.getItem("token");

      if (savedUser && token) {
        try {
          setUser(JSON.parse(savedUser));
          setAuthLoading(false);
          return;
        } catch (e) {
          console.error("Gagal parse user local", e);
        }
      }

      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (session?.user) {
        setUser(session.user);
        localStorage.setItem("token", session.access_token);
        localStorage.setItem("user", JSON.stringify(session.user));
      }
      setAuthLoading(false);
    };

    checkAuth();
  }, []);

  // Fetch Kategori Custom
  const fetchCategories = async () => {
    if (!user) return;
    try {
      const res = await API.get("/api/categories");
      const list = res.data?.data || res.data || [];
      setCustomCategories(list);
    } catch (err) {
      console.error("Gagal mengambil kategori kustom:", err);
    }
  };

  // State Transaksi
  const [transactions, setTransactions] = useState(() => {
    const savedTx = localStorage.getItem("hikari_transactions");
    if (savedTx) {
      try {
        return JSON.parse(savedTx);
      } catch (e) {
        console.error("Gagal parse localStorage", e);
      }
    }
    return [];
  });

  // Fetch Transaksi dari Backend & Log Diagnosa
  const fetchTransactions = async () => {
    if (!user) return;
    try {
      const res = await API.get("/api/transactions");
      console.log("--> Respon Data Transaksi dari DB:", res.data);

      const list = res.data?.data || res.data || [];
      setTransactions(list);
    } catch (err) {
      console.error(
        "Gagal mengambil data transaksi dari database:",
        err.response?.data || err.message,
      );
    }
  };

  // Fetch Kategori & Transaksi SETELAH USER TERAUTENTIKASI
  useEffect(() => {
    if (user) {
      fetchCategories();
      fetchTransactions();
    }
  }, [user]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
    setCustomCategories([]);
    setTransactions([]);
  };

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [location.pathname]);

  useEffect(() => {
    localStorage.setItem("hikari_transactions", JSON.stringify(transactions));
  }, [transactions]);

  const income = transactions
    .filter((t) => t.type === "income")
    .reduce((acc, t) => acc + t.amount, 0);

  const expense = transactions
    .filter((t) => t.type === "expense")
    .reduce((acc, t) => acc + t.amount, 0);

  const totalBalance = income - expense;

  const handleAddTransaction = (newTx) => {
    setTransactions((prev) => [newTx, ...prev]);
    fetchTransactions();
  };

  // Hapus transaksi dari Database via Express Backend & Local State
  const handleDeleteTransaction = async (id) => {
    try {
      await API.delete(`/api/transactions/${id}`);
      setTransactions((prev) => prev.filter((t) => t.id !== id));
      console.log("Transaksi berhasil dihapus dari database!");
    } catch (err) {
      console.error(
        "Gagal menghapus transaksi dari database:",
        err.response?.data?.message || err.message,
      );
      alert("Gagal menghapus data dari database.");
    }
  };

  // Edit transaksi di Database via Express Backend & Local State
  const handleEditTransaction = async (id, updatedFields) => {
    try {
      await API.put(`/api/transactions/${id}`, updatedFields);
      setTransactions((prev) =>
        prev.map((t) => (t.id === id ? { ...t, ...updatedFields } : t)),
      );
    } catch (err) {
      console.error(
        "Gagal mengedit transaksi di database:",
        err.response?.data?.message || err.message,
      );
      alert("Gagal mengedit data transaksi.");
    }
  };

  const scrollToSummary = () => {
    const target = document.getElementById("section-summary");
    if (!target) return;

    const targetPosition =
      target.getBoundingClientRect().top + window.pageYOffset - 80;
    const startPosition = window.pageYOffset;
    const distance = targetPosition - startPosition;
    const duration = 1000;
    let startTime = null;

    const easeOutQuint = (t) => 1 - Math.pow(1 - t, 5);

    const animation = (currentTime) => {
      if (startTime === null) startTime = currentTime;
      const timeElapsed = currentTime - startTime;
      const progress = Math.min(timeElapsed / duration, 1);
      const easeProgress = easeOutQuint(progress);

      window.scrollTo(0, startPosition + distance * easeProgress);

      if (timeElapsed < duration) {
        requestAnimationFrame(animation);
      }
    };

    requestAnimationFrame(animation);
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-slate-50 text-slate-700 flex items-center justify-center font-sans">
        <p className="font-medium animate-pulse">Memuat Hikari Finance...</p>
      </div>
    );
  }

  if (!user) {
    return <Login onLoginSuccess={(userData) => setUser(userData)} />;
  }

  const displayName =
    user?.user_metadata?.full_name?.split(" ")[0] ||
    user?.user_metadata?.name?.split(" ")[0] ||
    (user?.email ? user.email.split("@")[0] : "User");

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans pb-24">
      <Navbar user={user} onLogout={handleLogout} />

      <main className="max-w-6xl mx-auto px-4 sm:px-8 pt-6">
        <div
          key={location.pathname}
          className="animate-in fade-in slide-in-from-bottom-2 duration-300 ease-in-out"
        >
          <Routes location={location}>
            <Route
              path="/"
              element={
                <div className="space-y-16">
                  <section className="min-h-[calc(100vh-140px)] flex flex-col justify-center pb-8">
                    <HeroGreeting userName={displayName} />
                    <BalanceCard
                      totalBalance={totalBalance}
                      onOpenModal={() => setIsModalOpen(true)}
                      onScrollToSummary={scrollToSummary}
                    />
                  </section>

                  <section id="section-summary" className="scroll-mt-20 pt-2">
                    <SummaryCards transactions={transactions} />
                  </section>

                  <section id="section-annual" className="pt-2">
                    <AnnualReport transactions={transactions} />
                  </section>
                </div>
              }
            />

            <Route
              path="/history"
              element={
                <div className="pt-4">
                  <TransactionHistory
                    transactions={transactions}
                    onDeleteTransaction={handleDeleteTransaction}
                    onEditTransaction={handleEditTransaction}
                  />
                </div>
              }
            />
          </Routes>
        </div>
      </main>

      <TransactionModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onAddTransaction={handleAddTransaction}
        customCategories={customCategories}
        refreshCategories={fetchCategories}
      />
    </div>
  );
}
