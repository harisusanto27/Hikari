import React, { useState, useEffect } from "react";
import { Routes, Route, useLocation } from "react-router-dom";
import Login from "./components/Login";
import Navbar from "./components/Navbar";
import TraktirPage from "./components/TraktirPage";
import HeroGreeting from "./components/HeroGreeting";
import BalanceCard from "./components/BalanceCard";
import SummaryCards from "./components/SummaryCards";
import AnnualReport from "./components/AnnualReport";
import TransactionHistory from "./components/TransactionHistory";
import TransactionModal from "./components/TransactionModal";
import Footer from "./components/Footer";
import { supabase } from "./config/supabase";
import API from "./api/axios";

export default function App() {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [customCategories, setCustomCategories] = useState([]);
  const location = useLocation();

  // Cek Autentikasi & Listener Sesi Supabase (Auto-Sync & Auto-Refresh Token)
  useEffect(() => {
    const checkAuth = async () => {
      // 1. Tampilkan data dari localStorage dulu agar loading cepat
      const savedUser = localStorage.getItem("user");
      if (savedUser) {
        try {
          setUser(JSON.parse(savedUser));
        } catch (e) {
          console.error("Gagal parse user local", e);
        }
      }

      // 2. Verifikasi sesi aktif & perbarui token dari Supabase
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (session?.user) {
        setUser(session.user);
        localStorage.setItem("token", session.access_token);
        localStorage.setItem("user", JSON.stringify(session.user));
      } else if (!savedUser) {
        setUser(null);
        localStorage.removeItem("token");
        localStorage.removeItem("user");
      }

      setAuthLoading(false);
    };

    checkAuth();

    // 3. Listener otomatis jika token di-refresh oleh Supabase di background
    const { data: authListener } = supabase.auth.onAuthStateChange(
      (event, session) => {
        if (session?.user) {
          setUser(session.user);
          localStorage.setItem("token", session.access_token);
          localStorage.setItem("user", JSON.stringify(session.user));
        } else if (event === "SIGNED_OUT") {
          setUser(null);
          localStorage.removeItem("token");
          localStorage.removeItem("user");
        }
      },
    );

    return () => {
      authListener?.subscription?.unsubscribe();
    };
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
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans flex flex-col justify-between">
      <div>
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
              <Route path="/traktir" element={<TraktirPage />} />
            </Routes>
          </div>
        </main>
      </div>

      {/* Footer Komponen */}
      <Footer
        onTraktirKopi={async () => {
          try {
            // 1. Minta token ke backend lokal lu
            const response = await axios.post(
              "http://localhost:5000/api/traktir",
            );
            const snapToken = response.data.token;

            // 2. Panggil popup Midtrans Snap
            window.snap.pay(snapToken, {
              onSuccess: function (result) {
                alert("Wah, makasih banyak traktiran kopinya bro!");
              },
              onPending: function (result) {
                alert("Sip, nunggu lu bayar nih...");
              },
              onError: function (result) {
                alert("Yah, pembayarannya gagal.");
              },
              onClose: function () {
                alert("Loh kok ditutup popup-nya? Gak jadi traktir ya?");
              },
            });
          } catch (error) {
            console.error("Gagal memuat Snap", error);
            alert("Server lagi ngopi, coba lagi nanti!");
          }
        }}
      />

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
