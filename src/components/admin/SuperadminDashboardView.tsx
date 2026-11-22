"use client";

import { useState, useMemo, useEffect, useRef } from "react";
import Link from "next/link";
import { formatCurrency, formatDate } from "@/src/lib/utils";
import {
  activateBusinessAction,
  deactivateBusinessAction,
  extendTrialAction,
  setCustomTrialDateAction,
  deleteBusinessAction,
  impersonateBusinessAction,
  resetUserPasswordAction,
} from "@/src/actions/superadmin";
import { logoutAction } from "@/src/actions/auth";
import {
  ShieldCheck,
  Building2,
  Store,
  Users,
  Search,
  CheckCircle,
  Clock,
  AlertTriangle,
  Trash2,
  Power,
  Calendar,
  TrendingUp,
  X,
  Loader2,
  AlertCircle,
  Eye,
  LogOut,
  Sparkles,
  ShoppingBag,
  LayoutDashboard,
  BarChart3,
  Layers,
  Menu,
  ExternalLink,
  MoreVertical,
  KeyRound,
  Check,
  RefreshCw,
  BadgeCheck,
} from "lucide-react";

export interface AdminBusinessItem {
  id: string;
  name: string;
  slug: string;
  businessType: "STORE" | "RETAIL";
  currency: string;
  isActive: boolean;
  subscriptionStatus: "TRIAL" | "ACTIVE" | "SUSPENDED" | "EXPIRED";
  trialEndsAt: string | null;
  subscriptionEndsAt: string | null;
  createdAt: string;
  owner: {
    id: string;
    name: string;
    email: string;
    phone: string | null;
  } | null;
  stats: {
    totalProducts: number;
    totalSales: number;
    totalBranches: number;
    revenue: number;
  };
}

export interface RecentActivityItem {
  id: string;
  invoiceNumber: string;
  businessName: string;
  businessType: "STORE" | "RETAIL";
  cashierName: string;
  total: number;
  createdAt: string;
}

interface SuperadminDashboardViewProps {
  adminEmail: string;
  adminName: string;
  businesses: AdminBusinessItem[];
  recentActivities: RecentActivityItem[];
}

type TabType = "overview" | "active-accounts" | "trial-accounts" | "all-accounts" | "traffic" | "logs";

export default function SuperadminDashboardView({
  adminEmail,
  adminName,
  businesses,
  recentActivities,
}: SuperadminDashboardViewProps) {
  const [activeTab, setActiveTab] = useState<TabType>("overview");
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  // Search & Filter
  const [search, setSearch] = useState("");
  const [selectedType, setSelectedType] = useState<string>("ALL");

  // Loading & Feedback
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Floating Dropdown Action Menu (Fixed Positioning - NEVER Clipped or Scrolled)
  const [dropdownMenu, setDropdownMenu] = useState<{
    biz: AdminBusinessItem;
    top: number;
    left: number;
  } | null>(null);

  // Modals state
  const [trialModalBiz, setTrialModalBiz] = useState<AdminBusinessItem | null>(null);
  const [detailModalBiz, setDetailModalBiz] = useState<AdminBusinessItem | null>(null);
  const [resetPwdBiz, setResetPwdBiz] = useState<AdminBusinessItem | null>(null);
  const [newPasswordInput, setNewPasswordInput] = useState<string>("");
  const [customTrialDate, setCustomTrialDate] = useState<string>("");

  // Close dropdown on outside click or window scroll
  useEffect(() => {
    const handleClose = () => setDropdownMenu(null);
    window.addEventListener("click", handleClose);
    window.addEventListener("scroll", handleClose, true);
    return () => {
      window.removeEventListener("click", handleClose);
      window.removeEventListener("scroll", handleClose, true);
    };
  }, []);

  // Helper for Trial calculation
  const getTrialRemainingDays = (trialEndsAt: string | null) => {
    if (!trialEndsAt) return 0;
    const end = new Date(trialEndsAt).getTime();
    const now = Date.now();
    const diff = Math.ceil((end - now) / (1000 * 60 * 60 * 24));
    return diff > 0 ? diff : 0;
  };

  const isTrialExpired = (trialEndsAt: string | null) => {
    if (!trialEndsAt) return false;
    return new Date(trialEndsAt).getTime() < Date.now();
  };

  // KPIs
  const totalBusinesses = businesses.length;
  const storeCount = businesses.filter((b) => b.businessType === "STORE").length;
  const retailCount = businesses.filter((b) => b.businessType === "RETAIL").length;

  const activeBusinesses = useMemo(
    () => businesses.filter((b) => b.subscriptionStatus === "ACTIVE" && b.isActive),
    [businesses]
  );

  const trialBusinesses = useMemo(
    () => businesses.filter((b) => b.subscriptionStatus === "TRIAL"),
    [businesses]
  );

  const suspendedBusinesses = useMemo(
    () => businesses.filter((b) => b.subscriptionStatus === "SUSPENDED" || !b.isActive),
    [businesses]
  );

  const totalPlatformRevenue = businesses.reduce((sum, b) => sum + b.stats.revenue, 0);
  const totalPlatformTransactions = businesses.reduce((sum, b) => sum + b.stats.totalSales, 0);

  // Filtered List depending on active tab
  const displayedBusinesses = useMemo(() => {
    let source = businesses;
    if (activeTab === "active-accounts") {
      source = activeBusinesses;
    } else if (activeTab === "trial-accounts") {
      source = trialBusinesses;
    }

    return source.filter((b) => {
      const matchType = selectedType === "ALL" || b.businessType === selectedType;
      const matchSearch =
        !search ||
        b.name.toLowerCase().includes(search.toLowerCase()) ||
        b.slug.toLowerCase().includes(search.toLowerCase()) ||
        (b.owner?.name && b.owner.name.toLowerCase().includes(search.toLowerCase())) ||
        (b.owner?.email && b.owner.email.toLowerCase().includes(search.toLowerCase()));

      return matchType && matchSearch;
    });
  }, [businesses, activeBusinesses, trialBusinesses, activeTab, selectedType, search]);

  // Top Active Businesses
  const topActiveBusinesses = useMemo(() => {
    return [...businesses]
      .sort((a, b) => b.stats.totalSales - a.stats.totalSales || b.stats.revenue - a.stats.revenue)
      .slice(0, 5);
  }, [businesses]);

  // Traffic / Activity Simulation Data
  const weeklyTrafficData = [
    { day: "Senin", storeTx: 14, retailTx: 28, total: 42 },
    { day: "Selasa", storeTx: 19, retailTx: 32, total: 51 },
    { day: "Rabu", storeTx: 22, retailTx: 35, total: 57 },
    { day: "Kamis", storeTx: 18, retailTx: 40, total: 58 },
    { day: "Jumat", storeTx: 31, retailTx: 52, total: 83 },
    { day: "Sabtu", storeTx: 45, retailTx: 78, total: 123 },
    { day: "Minggu", storeTx: 38, retailTx: 65, total: 103 },
  ];
  const maxWeeklyTx = Math.max(...weeklyTrafficData.map((d) => d.total));

  // Handlers
  const handleActivate = async (biz: AdminBusinessItem) => {
    if (!confirm(`Aktifkan status berlangganan resmi untuk toko "${biz.name}"?`)) return;
    setLoadingId(biz.id);
    setErrorMsg(null);
    const res = await activateBusinessAction(biz.id);
    setLoadingId(null);
    if (res.success) {
      setSuccessMsg(`Toko "${biz.name}" telah aktif berlangganan resmi.`);
      setTimeout(() => setSuccessMsg(null), 3500);
    } else {
      setErrorMsg(res.error || "Gagal mengaktifkan toko.");
    }
  };

  const handleDeactivate = async (biz: AdminBusinessItem) => {
    if (!confirm(`Nonaktifkan akun toko "${biz.name}"? Akun ini tidak akan dapat mengakses kasir POS.`)) return;
    setLoadingId(biz.id);
    setErrorMsg(null);
    const res = await deactivateBusinessAction(biz.id);
    setLoadingId(null);
    if (res.success) {
      setSuccessMsg(`Akun "${biz.name}" telah dinonaktifkan.`);
      setTimeout(() => setSuccessMsg(null), 3500);
    } else {
      setErrorMsg(res.error || "Gagal menonaktifkan toko.");
    }
  };

  const handleExtendTrial = async (bizId: string, days: number) => {
    setLoadingId(bizId);
    setErrorMsg(null);
    const res = await extendTrialAction(bizId, days);
    setLoadingId(null);
    if (res.success) {
      setTrialModalBiz(null);
      setSuccessMsg(`Masa trial berhasil diperpanjang +${days} hari.`);
      setTimeout(() => setSuccessMsg(null), 3500);
    } else {
      setErrorMsg(res.error || "Gagal memperpanjang trial.");
    }
  };

  const handleSetCustomDate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!trialModalBiz || !customTrialDate) return;
    setLoadingId(trialModalBiz.id);
    setErrorMsg(null);
    const res = await setCustomTrialDateAction(trialModalBiz.id, customTrialDate);
    setLoadingId(null);
    if (res.success) {
      setTrialModalBiz(null);
      setSuccessMsg(`Masa trial berhasil diperbarui ke ${customTrialDate}.`);
      setTimeout(() => setSuccessMsg(null), 3500);
    } else {
      setErrorMsg(res.error || "Gagal mengatur tanggal trial.");
    }
  };

  const handleDelete = async (biz: AdminBusinessItem) => {
    if (!confirm(`⚠️ Hapus permanen toko "${biz.name}" beserta seluruh produk dan penjualannya?`)) return;
    setLoadingId(biz.id);
    setErrorMsg(null);
    const res = await deleteBusinessAction(biz.id);
    setLoadingId(null);
    if (res.success) {
      setSuccessMsg(`Toko "${biz.name}" telah dihapus permanen.`);
      setTimeout(() => setSuccessMsg(null), 3500);
    } else {
      setErrorMsg(res.error || "Gagal menghapus toko.");
    }
  };

  const handleImpersonate = async (bizId: string) => {
    setLoadingId(bizId);
    await impersonateBusinessAction(bizId);
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetPwdBiz || !resetPwdBiz.owner) return;
    setLoadingId(resetPwdBiz.id);
    setErrorMsg(null);

    const res = await resetUserPasswordAction(resetPwdBiz.owner.id, newPasswordInput);
    setLoadingId(null);

    if (res.success) {
      setSuccessMsg(`Password untuk "${resetPwdBiz.owner.email}" berhasil diubah menjadi: ${res.newPassword}`);
      setResetPwdBiz(null);
      setNewPasswordInput("");
      setTimeout(() => setSuccessMsg(null), 6000);
    } else {
      setErrorMsg(res.error || "Gagal mereset password.");
    }
  };

  const renderSidebarNav = () => (
    <div className="p-3 space-y-5 flex-1 overflow-y-auto">
      {/* Group 1: Ringkasan & Trafik */}
      <div className="space-y-1">
        <div className="px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
          Ringkasan Utama
        </div>

        <button
          onClick={() => {
            setActiveTab("overview");
            setIsMobileSidebarOpen(false);
          }}
          className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold transition-all text-left cursor-pointer ${
            activeTab === "overview"
              ? "bg-[#00a4f4] text-white shadow-sm shadow-[#00a4f4]/30"
              : "text-slate-700 hover:bg-slate-100"
          }`}
        >
          <LayoutDashboard className="w-4 h-4" /> Dashboard Ringkasan
        </button>

        <button
          onClick={() => {
            setActiveTab("traffic");
            setIsMobileSidebarOpen(false);
          }}
          className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold transition-all text-left cursor-pointer ${
            activeTab === "traffic"
              ? "bg-[#00a4f4] text-white shadow-sm shadow-[#00a4f4]/30"
              : "text-slate-700 hover:bg-slate-100"
          }`}
        >
          <BarChart3 className="w-4 h-4" /> Grafik & Trafik Keaktifan
        </button>
      </div>

      {/* Group 2: Pemisahan Halaman Akun Aktif vs Akun Trial */}
      <div className="space-y-1">
        <div className="px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
          Kelola Langganan Toko
        </div>

        {/* TAB AKUN AKTIF */}
        <button
          onClick={() => {
            setActiveTab("active-accounts");
            setIsMobileSidebarOpen(false);
          }}
          className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-bold transition-all text-left cursor-pointer ${
            activeTab === "active-accounts"
              ? "bg-[#00a4f4] text-white shadow-sm shadow-[#00a4f4]/30"
              : "text-slate-700 hover:bg-slate-100"
          }`}
        >
          <div className="flex items-center gap-2.5">
            <BadgeCheck className="w-4 h-4 text-emerald-500" /> Akun Aktif Berlangganan
          </div>
          <span
            className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
              activeTab === "active-accounts" ? "bg-white/20 text-white" : "bg-emerald-50 text-emerald-700 border border-emerald-200"
            }`}
          >
            {activeBusinesses.length}
          </span>
        </button>

        {/* TAB AKUN TRIAL */}
        <button
          onClick={() => {
            setActiveTab("trial-accounts");
            setIsMobileSidebarOpen(false);
          }}
          className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-bold transition-all text-left cursor-pointer ${
            activeTab === "trial-accounts"
              ? "bg-[#00a4f4] text-white shadow-sm shadow-[#00a4f4]/30"
              : "text-slate-700 hover:bg-slate-100"
          }`}
        >
          <div className="flex items-center gap-2.5">
            <Clock className="w-4 h-4 text-amber-500" /> Akun Masa Trial (7 Hari)
          </div>
          <span
            className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
              activeTab === "trial-accounts" ? "bg-white/20 text-white" : "bg-amber-50 text-amber-700 border border-amber-200"
            }`}
          >
            {trialBusinesses.length}
          </span>
        </button>

        {/* TAB SEMUA AKUN */}
        <button
          onClick={() => {
            setActiveTab("all-accounts");
            setIsMobileSidebarOpen(false);
          }}
          className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-bold transition-all text-left cursor-pointer ${
            activeTab === "all-accounts"
              ? "bg-[#00a4f4] text-white shadow-sm shadow-[#00a4f4]/30"
              : "text-slate-700 hover:bg-slate-100"
          }`}
        >
          <div className="flex items-center gap-2.5">
            <Building2 className="w-4 h-4 text-slate-500" /> Semua Toko & Retail
          </div>
          <span
            className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
              activeTab === "all-accounts" ? "bg-white/20 text-white" : "bg-slate-100 text-slate-600"
            }`}
          >
            {totalBusinesses}
          </span>
        </button>
      </div>

      {/* Group 3: Log Transaksi */}
      <div className="space-y-1">
        <div className="px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
          Audit & Aktivitas
        </div>

        <button
          onClick={() => {
            setActiveTab("logs");
            setIsMobileSidebarOpen(false);
          }}
          className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold transition-all text-left cursor-pointer ${
            activeTab === "logs"
              ? "bg-[#00a4f4] text-white shadow-sm shadow-[#00a4f4]/30"
              : "text-slate-700 hover:bg-slate-100"
          }`}
        >
          <Layers className="w-4 h-4" /> Audit Transaksi POS
        </button>
      </div>
    </div>
  );

  return (
    <div className="h-screen overflow-hidden bg-slate-50 text-slate-900 flex flex-col md:flex-row">
      {/* MOBILE DRAWER */}
      {isMobileSidebarOpen && (
        <div className="md:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs"
            onClick={() => setIsMobileSidebarOpen(false)}
          />
          <aside className="relative w-72 max-w-[85vw] h-full bg-white shadow-2xl flex flex-col z-50 animate-in slide-in-from-left duration-250 select-none">
            <div className="p-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-[#00a4f4] text-white flex items-center justify-center font-black shadow-md shadow-[#00a4f4]/25">
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <div>
                  <div className="font-extrabold text-sm text-slate-900 leading-tight">
                    Toko<span className="text-[#00a4f4]">&</span>Retail
                  </div>
                  <div className="text-[9px] font-bold text-[#00a4f4] uppercase tracking-wider">
                    Superadmin Portal
                  </div>
                </div>
              </div>

              <button
                onClick={() => setIsMobileSidebarOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {renderSidebarNav()}

            <div className="p-3 border-t border-slate-200 bg-slate-50">
              <div className="font-bold text-xs text-slate-900 truncate">{adminName}</div>
              <div className="text-[10px] text-slate-500 font-mono truncate mb-2">{adminEmail}</div>
              <form action={logoutAction}>
                <button
                  type="submit"
                  className="w-full py-2 px-3 rounded-xl bg-white border border-slate-300 hover:bg-rose-50 hover:text-rose-600 text-slate-700 text-xs font-bold transition-colors flex items-center justify-center gap-1.5 shadow-2xs"
                >
                  <LogOut className="w-3.5 h-3.5" /> Keluar
                </button>
              </form>
            </div>
          </aside>
        </div>
      )}

      {/* DESKTOP SIDEBAR: Bersih, Rapi & Simple (Light Theme) */}
      <aside className="hidden md:flex flex-col md:w-64 h-full bg-white border-r border-slate-200 shrink-0 shadow-2xs z-30 select-none">
        {/* Brand Header */}
        <div className="p-4 border-b border-slate-200">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-[#00a4f4] text-white flex items-center justify-center font-black shadow-md shadow-[#00a4f4]/25">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="font-extrabold text-base tracking-tight text-slate-900 leading-tight">
                Toko<span className="text-[#00a4f4]">&</span>Retail
              </div>
              <div className="text-[10px] font-bold text-[#00a4f4] uppercase tracking-wider">
                Superadmin Portal
              </div>
            </div>
          </div>
        </div>

        {/* Sidebar Nav Items */}
        {renderSidebarNav()}

        {/* Superadmin Footer Card */}
        <div className="p-3 border-t border-slate-200 bg-slate-50">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 min-w-0">
              <div className="w-8 h-8 rounded-full bg-sky-100 text-[#00a4f4] flex items-center justify-center font-bold text-xs shrink-0 border border-sky-200">
                SA
              </div>
              <div className="min-w-0">
                <div className="text-xs font-bold text-slate-800 truncate">{adminName}</div>
                <div className="text-[10px] text-slate-500 font-mono truncate">{adminEmail}</div>
              </div>
            </div>

            <form action={logoutAction}>
              <button
                type="submit"
                title="Keluar dari Superadmin"
                className="p-1.5 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition-colors"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>
      </aside>

      {/* MAIN CONTENT AREA */}
      <main className="flex-1 h-full flex flex-col min-w-0 overflow-y-auto">
        {/* Top Navbar */}
        <header className="h-14 border-b border-slate-200 bg-white/95 backdrop-blur-md px-6 flex items-center justify-between sticky top-0 z-20 shadow-2xs">
          <div className="flex items-center gap-3 text-xs text-slate-500">
            {/* Mobile menu trigger */}
            <button
              onClick={() => setIsMobileSidebarOpen(!isMobileSidebarOpen)}
              className="md:hidden p-1.5 rounded-lg text-slate-600 hover:bg-slate-100"
              title="Menu Navigasi"
            >
              <Menu className="w-5 h-5" />
            </button>

            <span className="font-bold text-slate-800">Superadmin Control</span>
            <span>/</span>
            <span className="capitalize font-medium text-slate-600">
              {activeTab === "overview" && "Dashboard Ringkasan"}
              {activeTab === "active-accounts" && "Halaman Khusus Akun Aktif Berlangganan"}
              {activeTab === "trial-accounts" && "Halaman Khusus Akun Masa Trial (7 Hari)"}
              {activeTab === "all-accounts" && "Daftar Semua Toko & Retail"}
              {activeTab === "traffic" && "Grafik & Trafik Keaktifan Pengguna"}
              {activeTab === "logs" && "Audit Transaksi POS Real-Time"}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              Sistem Normal & Aktif
            </div>

            {/* Quick Link to Merchant Demo */}
            {businesses.length > 0 && (
              <button
                onClick={() => handleImpersonate(businesses[0].id)}
                className="px-3.5 py-1.5 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition-colors flex items-center gap-1.5"
                title="Buka dashboard sebagai merchant"
              >
                <Store className="w-3.5 h-3.5 text-[#00a4f4]" /> Masuk ke Toko Demo
              </button>
            )}
          </div>
        </header>

        {/* Content Container */}
        <div className="flex-1 p-6 space-y-6">
          {/* Notification Toasts */}
          {successMsg && (
            <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center gap-2 shadow-2xs">
              <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" /> {successMsg}
            </div>
          )}
          {errorMsg && (
            <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-bold flex items-center gap-2 shadow-2xs">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" /> {errorMsg}
            </div>
          )}

          {/* TAB 1: OVERVIEW */}
          {activeTab === "overview" && (
            <div className="space-y-6">
              <div>
                <h1 className="text-xl font-black text-slate-900 tracking-tight">
                  Ringkasan Ekosistem Toko&Retail
                </h1>
                <p className="text-xs text-slate-500">
                  Pantau pertumbuhan akun, pemisahan akun aktif vs akun trial, dan grafik aktivitas toko.
                </p>
              </div>

              {/* KPI Cards */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div
                  onClick={() => setActiveTab("all-accounts")}
                  className="p-5 rounded-2xl bg-white border border-slate-200 shadow-2xs cursor-pointer hover:border-[#00a4f4] transition-all"
                >
                  <div className="flex items-center justify-between text-slate-500 text-xs font-semibold mb-1">
                    <span>Total Akun Toko & Retail</span>
                    <Building2 className="w-4 h-4 text-[#00a4f4]" />
                  </div>
                  <div className="text-2xl font-black text-slate-900">{totalBusinesses} Toko</div>
                  <div className="mt-2 text-[11px] text-slate-500 flex items-center gap-1.5">
                    <span className="font-bold text-emerald-600">{storeCount} Toko (UMKM)</span>
                    <span>•</span>
                    <span className="font-bold text-sky-600">{retailCount} Retail</span>
                  </div>
                </div>

                <div
                  onClick={() => setActiveTab("active-accounts")}
                  className="p-5 rounded-2xl bg-white border border-slate-200 shadow-2xs cursor-pointer hover:border-emerald-400 transition-all"
                >
                  <div className="flex items-center justify-between text-slate-500 text-xs font-semibold mb-1">
                    <span>Akun Aktif Berlangganan</span>
                    <BadgeCheck className="w-4 h-4 text-emerald-500" />
                  </div>
                  <div className="text-2xl font-black text-emerald-600">{activeBusinesses.length} Toko Aktif</div>
                  <div className="mt-2 text-[11px] text-slate-500">
                    Resmi berlangganan tanpa batas waktu trial
                  </div>
                </div>

                <div
                  onClick={() => setActiveTab("trial-accounts")}
                  className="p-5 rounded-2xl bg-white border border-slate-200 shadow-2xs cursor-pointer hover:border-amber-400 transition-all"
                >
                  <div className="flex items-center justify-between text-slate-500 text-xs font-semibold mb-1">
                    <span>Akun Masa Trial (7 Hari)</span>
                    <Clock className="w-4 h-4 text-amber-500" />
                  </div>
                  <div className="text-2xl font-black text-amber-600">{trialBusinesses.length} Toko Trial</div>
                  <div className="mt-2 text-[11px] text-slate-500">
                    Dalam masa percobaan gratis 7 hari
                  </div>
                </div>

                <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-2xs">
                  <div className="flex items-center justify-between text-slate-500 text-xs font-semibold mb-1">
                    <span>Total Transaksi & Omset</span>
                    <TrendingUp className="w-4 h-4 text-sky-500" />
                  </div>
                  <div className="text-2xl font-black text-slate-900">{totalPlatformTransactions} Struk</div>
                  <div className="mt-2 text-[11px] font-bold text-emerald-600">
                    Omset: {formatCurrency(totalPlatformRevenue, "IDR")}
                  </div>
                </div>
              </div>

              {/* Visual Graphic Section */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Visual Bar Chart */}
                <div className="lg:col-span-2 p-5 rounded-2xl bg-white border border-slate-200 shadow-2xs space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                    <div>
                      <h3 className="font-black text-sm text-slate-900 flex items-center gap-2">
                        <BarChart3 className="w-4 h-4 text-[#00a4f4]" /> Grafik Trafik Transaksi Toko vs Retail (7 Hari)
                      </h3>
                      <p className="text-[11px] text-slate-400">
                        Perbandingan volume struk belanja setiap hari.
                      </p>
                    </div>
                    <div className="flex items-center gap-3 text-[11px] font-bold">
                      <span className="flex items-center gap-1 text-emerald-600">
                        <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block" /> Mode Toko
                      </span>
                      <span className="flex items-center gap-1 text-sky-600">
                        <span className="w-2.5 h-2.5 rounded-full bg-[#00a4f4] inline-block" /> Mode Retail
                      </span>
                    </div>
                  </div>

                  <div className="pt-4">
                    <div className="h-44 flex items-end justify-between gap-3 px-2 border-b border-slate-200 pb-2">
                      {weeklyTrafficData.map((item, idx) => {
                        const heightPct = Math.round((item.total / maxWeeklyTx) * 100);
                        const storePct = Math.round((item.storeTx / item.total) * 100);
                        const retailPct = 100 - storePct;

                        return (
                          <div key={idx} className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end group">
                            <div className="text-[10px] font-bold text-slate-600 opacity-0 group-hover:opacity-100 transition-opacity bg-slate-100 px-1.5 py-0.5 rounded">
                              {item.total} tx
                            </div>
                            <div
                              style={{ height: `${heightPct}%` }}
                              className="w-full max-w-[36px] rounded-t-lg overflow-hidden flex flex-col transition-all group-hover:brightness-95"
                            >
                              <div style={{ height: `${retailPct}%` }} className="bg-[#00a4f4] w-full" />
                              <div style={{ height: `${storePct}%` }} className="bg-emerald-500 w-full" />
                            </div>
                            <span className="text-[10px] font-bold text-slate-500">{item.day}</span>
                          </div>
                        );
                      })}
                    </div>
                    <div className="flex justify-between items-center text-[10px] text-slate-400 mt-2 px-1">
                      <span>Aktivitas stabil di seluruh tenant</span>
                      <span>Puncak transaksi: Akhir pekan</span>
                    </div>
                  </div>
                </div>

                {/* Top Active Users Card */}
                <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-2xs space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                    <h3 className="font-black text-sm text-slate-900 flex items-center gap-2">
                      <TrendingUp className="w-4 h-4 text-emerald-600" /> Toko Paling Aktif
                    </h3>
                  </div>

                  <div className="space-y-3">
                    {topActiveBusinesses.map((biz, idx) => (
                      <div
                        key={biz.id}
                        className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between"
                      >
                        <div className="flex items-center gap-2.5">
                          <div className="w-6 h-6 rounded-lg bg-sky-100 text-[#00a4f4] font-black text-xs flex items-center justify-center shrink-0">
                            {idx + 1}
                          </div>
                          <div className="min-w-0">
                            <div className="font-bold text-xs text-slate-900 truncate">{biz.name}</div>
                            <div className="text-[10px] text-slate-400 truncate">
                              {biz.businessType === "STORE" ? "Toko UMKM" : "Retail Modern"} • {biz.stats.totalProducts} Produk
                            </div>
                          </div>
                        </div>

                        <div className="text-right shrink-0">
                          <div className="font-black text-xs text-slate-900">
                            {biz.stats.totalSales} Struk
                          </div>
                          <div className="text-[10px] text-emerald-600 font-bold">
                            {formatCurrency(biz.stats.revenue, biz.currency)}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  <button
                    onClick={() => setActiveTab("active-accounts")}
                    className="w-full py-2 rounded-full border border-slate-300 hover:bg-slate-100 text-slate-700 text-xs font-bold transition-colors"
                  >
                    Buka Halaman Akun Aktif &rarr;
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2, 3, 4: TABLES (AKUN AKTIF, AKUN TRIAL, SEMUA AKUN) */}
          {(activeTab === "active-accounts" || activeTab === "trial-accounts" || activeTab === "all-accounts") && (
            <div className="space-y-4">
              {/* Header Tab & Keterangan */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h1 className="text-xl font-black text-slate-900 tracking-tight flex items-center gap-2">
                    {activeTab === "active-accounts" && (
                      <>
                        <BadgeCheck className="w-5 h-5 text-emerald-600" />
                        Daftar Akun Aktif Berlangganan
                      </>
                    )}
                    {activeTab === "trial-accounts" && (
                      <>
                        <Clock className="w-5 h-5 text-amber-500" />
                        Daftar Akun Masa Trial (7 Hari)
                      </>
                    )}
                    {activeTab === "all-accounts" && (
                      <>
                        <Building2 className="w-5 h-5 text-[#00a4f4]" />
                        Semua Toko & Retail Terdaftar
                      </>
                    )}
                  </h1>
                  <p className="text-xs text-slate-500">
                    {activeTab === "active-accounts" &&
                      "Khusus menampilkan toko yang sudah resmi aktif berlangganan (bukan masa trial)."}
                    {activeTab === "trial-accounts" &&
                      "Khusus menampilkan toko yang sedang dalam masa percobaan 7 hari. Anda dapat memperpanjang trial atau mengaktifkan langganan."}
                    {activeTab === "all-accounts" &&
                      "Menampilkan seluruh tenant di platform Toko&Retail."}
                  </p>
                </div>

                {/* Filter Kategori: Toko vs Retail */}
                <div className="flex items-center gap-1 bg-white p-1 rounded-full border border-slate-200 shadow-2xs">
                  <button
                    onClick={() => setSelectedType("ALL")}
                    className={`px-3 py-1 rounded-full text-xs font-bold transition-all ${
                      selectedType === "ALL"
                        ? "bg-[#00a4f4] text-white shadow-2xs"
                        : "text-slate-600 hover:bg-slate-100"
                    }`}
                  >
                    Semua Kategori
                  </button>
                  <button
                    onClick={() => setSelectedType("STORE")}
                    className={`px-3 py-1 rounded-full text-xs font-bold transition-all ${
                      selectedType === "STORE"
                        ? "bg-[#00a4f4] text-white shadow-2xs"
                        : "text-slate-600 hover:bg-slate-100"
                    }`}
                  >
                    Toko (UMKM)
                  </button>
                  <button
                    onClick={() => setSelectedType("RETAIL")}
                    className={`px-3 py-1 rounded-full text-xs font-bold transition-all ${
                      selectedType === "RETAIL"
                        ? "bg-[#00a4f4] text-white shadow-2xs"
                        : "text-slate-600 hover:bg-slate-100"
                    }`}
                  >
                    Retail Modern
                  </button>
                </div>
              </div>

              {/* Sub-Tabs Cepat Pemisah Akun Aktif vs Trial vs Semua */}
              <div className="flex flex-wrap items-center gap-2 p-1.5 bg-slate-100/90 rounded-2xl w-fit border border-slate-200/80">
                <button
                  onClick={() => setActiveTab("active-accounts")}
                  className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
                    activeTab === "active-accounts"
                      ? "bg-white text-emerald-700 shadow-sm border border-emerald-200"
                      : "text-slate-600 hover:text-slate-900 hover:bg-white/50"
                  }`}
                >
                  <BadgeCheck className="w-4 h-4 text-emerald-500" />
                  <span>Akun Aktif Berlangganan</span>
                  <span className="px-1.5 py-0.5 rounded-full text-[10px] bg-emerald-100 text-emerald-800 font-extrabold">
                    {activeBusinesses.length}
                  </span>
                </button>

                <button
                  onClick={() => setActiveTab("trial-accounts")}
                  className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
                    activeTab === "trial-accounts"
                      ? "bg-white text-amber-700 shadow-sm border border-amber-200"
                      : "text-slate-600 hover:text-slate-900 hover:bg-white/50"
                  }`}
                >
                  <Clock className="w-4 h-4 text-amber-500" />
                  <span>Akun Masa Trial (7 Hari)</span>
                  <span className="px-1.5 py-0.5 rounded-full text-[10px] bg-amber-100 text-amber-800 font-extrabold">
                    {trialBusinesses.length}
                  </span>
                </button>

                <button
                  onClick={() => setActiveTab("all-accounts")}
                  className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
                    activeTab === "all-accounts"
                      ? "bg-white text-[#00a4f4] shadow-sm border border-sky-200"
                      : "text-slate-600 hover:text-slate-900 hover:bg-white/50"
                  }`}
                >
                  <Building2 className="w-4 h-4 text-[#00a4f4]" />
                  <span>Semua Toko & Retail</span>
                  <span className="px-1.5 py-0.5 rounded-full text-[10px] bg-sky-100 text-sky-800 font-extrabold">
                    {totalBusinesses}
                  </span>
                </button>
              </div>

              {/* Search Bar */}
              <div className="p-3.5 rounded-2xl bg-white border border-slate-200 shadow-2xs flex items-center justify-between">
                <div className="relative w-full max-w-md">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Cari berdasarkan nama toko, nama pemilik, email login..."
                    className="w-full bg-slate-50 border border-slate-200 rounded-full pl-9 pr-4 py-1.5 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-[#00a4f4]"
                  />
                </div>
                <div className="text-xs text-slate-500 font-medium hidden sm:block">
                  Menampilkan <strong>{displayedBusinesses.length}</strong> toko
                </div>
              </div>

              {/* Accounts Table */}
              <div className="rounded-2xl bg-white border border-slate-200 shadow-2xs overflow-hidden">
                {displayedBusinesses.length === 0 ? (
                  <div className="py-16 text-center text-slate-400">
                    <Store className="w-10 h-10 mx-auto mb-2 text-slate-300" />
                    <p className="text-xs font-bold text-slate-600">
                      Tidak ada akun toko di kategori ini
                    </p>
                  </div>
                ) : (
                  <div className="overflow-x-auto min-h-[300px]">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="border-b border-slate-200 bg-slate-50/75 text-slate-500 font-bold uppercase tracking-wider text-[10px]">
                          <th className="py-3 px-4">Nama Toko & Kategori</th>
                          <th className="py-3 px-3">Pemilik & Kontak</th>
                          <th className="py-3 px-3">Status Langganan</th>
                          <th className="py-3 px-3">Masa Berlaku / Jatuh Tempo</th>
                          <th className="py-3 px-3">Produk & Transaksi</th>
                          <th className="py-3 px-4 text-center">Aksi</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {displayedBusinesses.map((biz) => {
                          const isTrial = biz.subscriptionStatus === "TRIAL";
                          const isActive = biz.subscriptionStatus === "ACTIVE";
                          const isSuspended = biz.subscriptionStatus === "SUSPENDED" || !biz.isActive;
                          const expired = isTrial && isTrialExpired(biz.trialEndsAt);
                          const remainingDays = getTrialRemainingDays(biz.trialEndsAt);

                          return (
                            <tr key={biz.id} className="hover:bg-slate-50/60 transition-colors">
                              {/* Nama Toko & Kategori */}
                              <td className="py-3.5 px-4">
                                <div className="font-black text-slate-900 text-xs">{biz.name}</div>
                                <div className="flex items-center gap-1.5 mt-0.5">
                                  <span
                                    className={`text-[9px] font-extrabold px-2 py-0.5 rounded-full ${
                                      biz.businessType === "STORE"
                                        ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                                        : "bg-sky-50 text-sky-700 border border-sky-200"
                                    }`}
                                  >
                                    {biz.businessType === "STORE" ? "TOKO (UMKM)" : "RETAIL"}
                                  </span>
                                  <span className="text-[10px] text-slate-400 font-mono">/{biz.slug}</span>
                                </div>
                              </td>

                              {/* Pemilik */}
                              <td className="py-3.5 px-3">
                                <div className="font-semibold text-slate-800">
                                  {biz.owner?.name || "Belum ada pemilik"}
                                </div>
                                <div className="text-[10px] text-slate-400 font-mono">{biz.owner?.email || "-"}</div>
                                {biz.owner?.phone && (
                                  <div className="text-[10px] text-slate-500">{biz.owner.phone}</div>
                                )}
                              </td>

                              {/* Status Langganan */}
                              <td className="py-3.5 px-3">
                                {isTrial && (
                                  expired ? (
                                    <span className="px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-rose-50 text-rose-700 border border-rose-200 flex items-center gap-1 w-fit">
                                      <AlertTriangle className="w-3 h-3" />
                                      Trial Berakhir
                                    </span>
                                  ) : (
                                    <span className="px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-amber-50 text-amber-700 border border-amber-200 flex items-center gap-1 w-fit">
                                      <Clock className="w-3 h-3" />
                                      Trial (Sisa {remainingDays} Hari)
                                    </span>
                                  )
                                )}
                                {isActive && (
                                  <span className="px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center gap-1 w-fit">
                                    <BadgeCheck className="w-3 h-3" />
                                    Aktif Berlangganan
                                  </span>
                                )}
                                {isSuspended && (
                                  <span className="px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-slate-100 text-slate-600 border border-slate-200 flex items-center gap-1 w-fit">
                                    <AlertTriangle className="w-3 h-3" />
                                    Nonaktif
                                  </span>
                                )}
                              </td>

                              {/* Masa Berlaku */}
                              <td className="py-3.5 px-3">
                                <div className="font-semibold text-slate-700 flex items-center gap-1 text-[11px]">
                                  <Calendar className="w-3 h-3 text-slate-400" />
                                  {isTrial
                                    ? biz.trialEndsAt
                                      ? formatDate(biz.trialEndsAt)
                                      : "7 Hari dari daftar"
                                    : biz.subscriptionEndsAt
                                    ? formatDate(biz.subscriptionEndsAt)
                                    : "Permanen"}
                                </div>
                                <div className="text-[10px] text-slate-400">
                                  Daftar: {formatDate(biz.createdAt)}
                                </div>
                              </td>

                              {/* Produk & Penjualan */}
                              <td className="py-3.5 px-3">
                                <div className="font-bold text-slate-800">
                                  {biz.stats.totalProducts} Produk • {biz.stats.totalSales} Penjualan
                                </div>
                                <div className="text-[10px] text-emerald-600 font-bold">
                                  Omset: {formatCurrency(biz.stats.revenue, biz.currency)}
                                </div>
                              </td>

                              {/* Aksi: Tombol Titik 3 Ramping (Zero Overflow Bug) */}
                              <td className="py-3.5 px-4 text-center">
                                <div className="flex items-center justify-center gap-1.5">
                                  {/* Quick Detail View */}
                                  <button
                                    onClick={() => setDetailModalBiz(biz)}
                                    className="p-1.5 rounded-lg text-slate-500 hover:text-[#00a4f4] hover:bg-sky-50 border border-slate-200 transition-colors shadow-2xs"
                                    title="Lihat Detail Toko"
                                  >
                                    <Eye className="w-4 h-4" />
                                  </button>

                                  {/* 3-Dots Floating Menu Trigger */}
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      const rect = e.currentTarget.getBoundingClientRect();
                                      const menuWidth = 224;
                                      const menuHeight = 270;
                                      const spaceBelow = window.innerHeight - rect.bottom;
                                      let top = spaceBelow >= menuHeight ? rect.bottom + 4 : Math.max(10, rect.top - menuHeight - 4);
                                      let left = rect.right - menuWidth;
                                      if (left < 10) left = 10;
                                      if (left + menuWidth > window.innerWidth) left = window.innerWidth - menuWidth - 10;

                                      if (dropdownMenu?.biz.id === biz.id) {
                                        setDropdownMenu(null);
                                      } else {
                                        setDropdownMenu({ biz, top, left });
                                      }
                                    }}
                                    className="p-1.5 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 border border-slate-200 transition-colors shadow-2xs flex items-center justify-center cursor-pointer"
                                    title="Pilihan Aksi Lengkap (Titik 3)"
                                  >
                                    <MoreVertical className="w-4 h-4" />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 5: TRAFFIC DETAIL */}
          {activeTab === "traffic" && (
            <div className="space-y-6">
              <div>
                <h1 className="text-xl font-black text-slate-900 tracking-tight">
                  Monitoring Trafik & Keaktifan Pengguna
                </h1>
                <p className="text-xs text-slate-500">
                  Analisis intensitas penggunaan kasir POS, jam sibuk transaksi, dan perbandingan aktivitas toko.
                </p>
              </div>

              {/* Visual Traffic Cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-2xs">
                  <div className="text-xs text-slate-500 font-semibold">Tingkat Retensi Merchant</div>
                  <div className="text-2xl font-black text-emerald-600 mt-1">94.8%</div>
                  <p className="text-[11px] text-slate-400 mt-1">
                    Persentase akun yang aktif membuka kasir POS setiap minggu.
                  </p>
                </div>

                <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-2xs">
                  <div className="text-xs text-slate-500 font-semibold">Waktu Tersibuk Transaksi</div>
                  <div className="text-2xl font-black text-[#00a4f4] mt-1">17:00 - 21:00 WIB</div>
                  <p className="text-[11px] text-slate-400 mt-1">
                    Waktu belanja sore dan malam hari menjadi jam terpadat transaksi.
                  </p>
                </div>

                <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-2xs">
                  <div className="text-xs text-slate-500 font-semibold">Perputaran Rata-rata per Struk</div>
                  <div className="text-2xl font-black text-slate-900 mt-1">Rp 157.000</div>
                  <p className="text-[11px] text-slate-400 mt-1">
                    Nilai transaksi rata-rata kasir di seluruh toko.
                  </p>
                </div>
              </div>

              {/* Detailed Ranking of Merchant Activity */}
              <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-2xs space-y-4">
                <h3 className="font-black text-sm text-slate-900">
                  Indeks Keaktifan Tenant & Skor Aktivitas
                </h3>
                <div className="space-y-3">
                  {businesses.map((biz) => {
                    const score = Math.min(100, Math.max(15, biz.stats.totalSales * 20 + biz.stats.totalProducts * 5));
                    return (
                      <div
                        key={biz.id}
                        className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div className="space-y-1">
                          <div className="font-bold text-xs text-slate-900 flex items-center gap-2">
                            {biz.name}
                            <span
                              className={`text-[9px] font-extrabold px-2 py-0.5 rounded-full ${
                                biz.businessType === "STORE"
                                  ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                                  : "bg-sky-50 text-sky-700 border border-sky-200"
                              }`}
                            >
                              {biz.businessType === "STORE" ? "TOKO" : "RETAIL"}
                            </span>
                          </div>
                          <div className="text-[11px] text-slate-500">
                            Pemilik: {biz.owner?.name || "-"} ({biz.owner?.email || "-"}) • Terdaftar: {formatDate(biz.createdAt)}
                          </div>
                        </div>

                        <div className="flex items-center gap-4">
                          <div className="w-36 text-right sm:text-left">
                            <div className="flex justify-between text-[10px] font-bold mb-1 text-slate-600">
                              <span>Skor Keaktifan</span>
                              <span>{score}%</span>
                            </div>
                            <div className="w-full bg-slate-200 rounded-full h-2 overflow-hidden">
                              <div
                                style={{ width: `${score}%` }}
                                className="bg-[#00a4f4] h-full rounded-full transition-all"
                              />
                            </div>
                          </div>

                          <button
                            onClick={() => handleImpersonate(biz.id)}
                            className="px-3 py-1.5 rounded-full bg-white hover:bg-slate-100 text-[#00a4f4] border border-slate-200 text-xs font-bold transition-colors flex items-center gap-1 shadow-2xs"
                          >
                            <ExternalLink className="w-3 h-3" /> Buka Toko
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* TAB 6: LOGS */}
          {activeTab === "logs" && (
            <div className="space-y-4">
              <div>
                <h1 className="text-xl font-black text-slate-900 tracking-tight">
                  Audit Transaksi Kasir POS Real-Time
                </h1>
                <p className="text-xs text-slate-500">
                  Histori seluruh transaksi struk pembayaran kasir yang terekam di ekosistem platform Toko&Retail.
                </p>
              </div>

              <div className="rounded-2xl bg-white border border-slate-200 shadow-2xs overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 bg-slate-50 text-slate-500 font-bold uppercase tracking-wider text-[10px]">
                        <th className="py-3 px-4">No. Invoice</th>
                        <th className="py-3 px-3">Toko / Merchant</th>
                        <th className="py-3 px-3">Kategori</th>
                        <th className="py-3 px-3">Kasir</th>
                        <th className="py-3 px-3">Waktu</th>
                        <th className="py-3 px-4 text-right">Total Transaksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {recentActivities.map((act) => (
                        <tr key={act.id} className="hover:bg-slate-50 transition-colors">
                          <td className="py-3.5 px-4 font-bold text-slate-900">{act.invoiceNumber}</td>
                          <td className="py-3.5 px-3 font-semibold text-slate-800">{act.businessName}</td>
                          <td className="py-3.5 px-3">
                            <span
                              className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${
                                act.businessType === "STORE"
                                  ? "bg-emerald-50 text-emerald-700"
                                  : "bg-sky-50 text-sky-700"
                              }`}
                            >
                              {act.businessType === "STORE" ? "TOKO" : "RETAIL"}
                            </span>
                          </td>
                          <td className="py-3.5 px-3 text-slate-600">{act.cashierName}</td>
                          <td className="py-3.5 px-3 text-slate-500">{formatDate(act.createdAt)}</td>
                          <td className="py-3.5 px-4 text-right font-black text-slate-900">
                            {formatCurrency(act.total, "IDR")}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <footer className="border-t border-slate-200 bg-white py-3.5 px-6 text-center text-xs text-slate-500 font-medium shrink-0">
          Copyright &copy; SaaS SATAK-2026
        </footer>
      </main>

      {/* MODAL 1: DETAIL AKUN / TOKO (RINGKAS & FOKUS PADA HAL PENTING) */}
      {detailModalBiz && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-3xl w-full max-w-lg p-6 shadow-2xl space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="font-extrabold text-base text-slate-900">Detail Informasi Akun Toko</h3>
                <p className="text-xs text-slate-500">{detailModalBiz.name}</p>
              </div>
              <button onClick={() => setDetailModalBiz(null)} className="text-slate-400 hover:text-slate-700">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* STATUS UTAMA HIGHLIGHT CARD */}
            <div
              className={`p-4 rounded-2xl border ${
                detailModalBiz.subscriptionStatus === "ACTIVE"
                  ? "bg-emerald-50/80 border-emerald-200"
                  : detailModalBiz.subscriptionStatus === "TRIAL"
                  ? isTrialExpired(detailModalBiz.trialEndsAt)
                    ? "bg-rose-50/80 border-rose-200"
                    : "bg-amber-50/80 border-amber-200"
                  : "bg-slate-100 border-slate-200"
              }`}
            >
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                    Status Akun & Masa Berlaku:
                  </span>
                  <div className="font-black text-base text-slate-900 mt-0.5 flex items-center gap-1.5">
                    {detailModalBiz.subscriptionStatus === "ACTIVE" && (
                      <span className="text-emerald-700 flex items-center gap-1">
                        <BadgeCheck className="w-5 h-5" /> AKTIF BERLANGGANAN RESMI
                      </span>
                    )}
                    {detailModalBiz.subscriptionStatus === "TRIAL" && (
                      isTrialExpired(detailModalBiz.trialEndsAt) ? (
                        <span className="text-rose-700 flex items-center gap-1">
                          <AlertTriangle className="w-5 h-5" /> MASA TRIAL TELAH BERAKHIR
                        </span>
                      ) : (
                        <span className="text-amber-700 flex items-center gap-1">
                          <Clock className="w-5 h-5" /> MASA TRIAL (Sisa {getTrialRemainingDays(detailModalBiz.trialEndsAt)} Hari)
                        </span>
                      )
                    )}
                    {detailModalBiz.subscriptionStatus === "SUSPENDED" && (
                      <span className="text-slate-700 flex items-center gap-1">
                        <AlertTriangle className="w-5 h-5" /> AKUN DINONAKTIFKAN (SUSPENDED)
                      </span>
                    )}
                  </div>
                </div>

                <span
                  className={`text-[10px] font-extrabold px-2.5 py-1 rounded-full ${
                    detailModalBiz.businessType === "STORE"
                      ? "bg-emerald-100 text-emerald-800"
                      : "bg-sky-100 text-sky-800"
                  }`}
                >
                  {detailModalBiz.businessType === "STORE" ? "MODE TOKO (UMKM)" : "MODE RETAIL"}
                </span>
              </div>

              {/* Tanggal Jatuh Tempo */}
              <div className="mt-2.5 pt-2 border-t border-slate-200/60 text-xs text-slate-700 flex items-center justify-between">
                <span>
                  {detailModalBiz.subscriptionStatus === "TRIAL"
                    ? "Masa Trial Berlaku Sampai:"
                    : "Masa Langganan Berlaku Sampai:"}
                </span>
                <strong className="font-bold">
                  {detailModalBiz.subscriptionStatus === "TRIAL"
                    ? detailModalBiz.trialEndsAt
                      ? formatDate(detailModalBiz.trialEndsAt)
                      : "7 Hari dari pendaftaran"
                    : detailModalBiz.subscriptionEndsAt
                    ? formatDate(detailModalBiz.subscriptionEndsAt)
                    : "Permanen"}
                </strong>
              </div>
            </div>

            {/* INFORMASI PEMILIK */}
            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2 text-xs">
              <div className="font-bold text-slate-900 border-b border-slate-200 pb-1 flex items-center gap-1.5">
                <Users className="w-4 h-4 text-[#00a4f4]" /> Identitas Pemilik Toko
              </div>
              <div className="grid grid-cols-2 gap-2 pt-0.5">
                <div>
                  <span className="text-slate-500">Nama Lengkap:</span>
                  <div className="font-bold text-slate-900 mt-0.5">{detailModalBiz.owner?.name || "-"}</div>
                </div>
                <div>
                  <span className="text-slate-500">Nomor Telepon:</span>
                  <div className="font-bold text-slate-900 mt-0.5">{detailModalBiz.owner?.phone || "-"}</div>
                </div>
                <div className="col-span-2">
                  <span className="text-slate-500">Email Login:</span>
                  <div className="font-mono font-bold text-slate-900 mt-0.5">{detailModalBiz.owner?.email || "-"}</div>
                </div>
              </div>
            </div>

            {/* RINGKASAN PRODUK & OMSET */}
            <div className="grid grid-cols-3 gap-2.5 text-center text-xs">
              <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200">
                <div className="text-[10px] text-slate-500">Total Produk</div>
                <div className="font-black text-slate-900 text-sm mt-0.5">{detailModalBiz.stats.totalProducts}</div>
              </div>
              <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200">
                <div className="text-[10px] text-slate-500">Total Penjualan</div>
                <div className="font-black text-slate-900 text-sm mt-0.5">{detailModalBiz.stats.totalSales}</div>
              </div>
              <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200">
                <div className="text-[10px] text-slate-500">Omset Toko</div>
                <div className="font-black text-emerald-600 text-sm mt-0.5">
                  {formatCurrency(detailModalBiz.stats.revenue, detailModalBiz.currency)}
                </div>
              </div>
            </div>

            {/* MODAL FOOTER ACTIONS */}
            <div className="pt-2 flex justify-between items-center">
              <button
                onClick={() => {
                  handleImpersonate(detailModalBiz.id);
                  setDetailModalBiz(null);
                }}
                className="px-4 py-2 rounded-full bg-[#00a4f4] hover:bg-[#0095de] text-white font-bold text-xs shadow-md shadow-[#00a4f4]/25 flex items-center gap-1.5"
              >
                <ExternalLink className="w-3.5 h-3.5" /> Buka Dashboard Toko
              </button>

              <button
                onClick={() => setDetailModalBiz(null)}
                className="px-5 py-2 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 2: RESET PASSWORD */}
      {resetPwdBiz && resetPwdBiz.owner && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-3xl w-full max-w-md p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="font-extrabold text-base text-slate-900">Reset Password Pengguna</h3>
                <p className="text-xs text-slate-500">{resetPwdBiz.owner.name} ({resetPwdBiz.name})</p>
              </div>
              <button onClick={() => setResetPwdBiz(null)} className="text-slate-400 hover:text-slate-700">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleResetPassword} className="space-y-4 text-xs">
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-600">
                <div>Email Akun: <strong>{resetPwdBiz.owner.email}</strong></div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Password Baru <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  minLength={6}
                  value={newPasswordInput}
                  onChange={(e) => setNewPasswordInput(e.target.value)}
                  placeholder="Masukkan password baru (minimal 6 karakter)"
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2 text-xs text-slate-900 font-mono focus:outline-none focus:border-[#00a4f4]"
                />
              </div>

              {/* Quick Preset Buttons */}
              <div className="flex items-center gap-2">
                <span className="text-[10px] text-slate-500">Pilihan cepat:</span>
                <button
                  type="button"
                  onClick={() => setNewPasswordInput("password123")}
                  className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-[10px] font-bold text-slate-700"
                >
                  password123
                </button>
                <button
                  type="button"
                  onClick={() => setNewPasswordInput(`toko${Math.floor(1000 + Math.random() * 9000)}`)}
                  className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-[10px] font-bold text-slate-700"
                >
                  Acak Otomatis
                </button>
              </div>

              <div className="pt-2 flex gap-2">
                <button
                  type="button"
                  onClick={() => setResetPwdBiz(null)}
                  className="px-4 py-2 rounded-full border border-slate-300 hover:bg-slate-100 text-slate-700 font-bold text-xs"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={loadingId === resetPwdBiz.id}
                  className="flex-1 py-2 rounded-full bg-[#00a4f4] hover:bg-[#0095de] text-white font-bold text-xs shadow-md shadow-[#00a4f4]/25 transition-all flex items-center justify-center gap-1.5"
                >
                  {loadingId === resetPwdBiz.id ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    "Simpan Password Baru"
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 3: ATUR MASA TRIAL */}
      {trialModalBiz && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-3xl w-full max-w-md p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="font-extrabold text-base text-slate-900">Atur Masa Trial</h3>
                <p className="text-xs text-slate-500 font-semibold">{trialModalBiz.name}</p>
              </div>
              <button onClick={() => setTrialModalBiz(null)} className="text-slate-400 hover:text-slate-700">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4 text-xs">
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-600">
                <span className="font-semibold">Masa trial saat ini:</span>
                <div className="font-bold text-slate-900 mt-0.5">
                  {trialModalBiz.trialEndsAt ? formatDate(trialModalBiz.trialEndsAt) : "Belum diset"}
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-2">
                  Perpanjang Cepat (+ Hari):
                </label>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    onClick={() => handleExtendTrial(trialModalBiz.id, 7)}
                    disabled={loadingId === trialModalBiz.id}
                    className="py-2.5 rounded-xl border border-slate-200 hover:bg-sky-50 hover:border-[#00a4f4] hover:text-[#00a4f4] text-slate-700 font-bold text-xs transition-colors"
                  >
                    +7 Hari
                  </button>
                  <button
                    onClick={() => handleExtendTrial(trialModalBiz.id, 14)}
                    disabled={loadingId === trialModalBiz.id}
                    className="py-2.5 rounded-xl border border-slate-200 hover:bg-sky-50 hover:border-[#00a4f4] hover:text-[#00a4f4] text-slate-700 font-bold text-xs transition-colors"
                  >
                    +14 Hari
                  </button>
                  <button
                    onClick={() => handleExtendTrial(trialModalBiz.id, 30)}
                    disabled={loadingId === trialModalBiz.id}
                    className="py-2.5 rounded-xl border border-slate-200 hover:bg-sky-50 hover:border-[#00a4f4] hover:text-[#00a4f4] text-slate-700 font-bold text-xs transition-colors"
                  >
                    +30 Hari
                  </button>
                </div>
              </div>

              <div className="border-t border-slate-100 pt-3">
                <form onSubmit={handleSetCustomDate} className="space-y-3">
                  <label className="block font-bold text-slate-700">
                    Atau Atur Tanggal Kadaluarsa Tertentu:
                  </label>
                  <input
                    type="date"
                    value={customTrialDate}
                    onChange={(e) => setCustomTrialDate(e.target.value)}
                    required
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2 text-xs text-slate-900 focus:outline-none focus:border-[#00a4f4]"
                  />
                  <button
                    type="submit"
                    disabled={loadingId === trialModalBiz.id}
                    className="w-full py-2.5 rounded-full bg-[#00a4f4] hover:bg-[#0095de] text-white font-bold text-xs shadow-md shadow-[#00a4f4]/25 transition-all flex items-center justify-center gap-1.5"
                  >
                    {loadingId === trialModalBiz.id ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      "Simpan Tanggal Trial Custom"
                    )}
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>
      )}
      {/* FLOATING ACTION DROPDOWN PORTAL: Fixed Position, ZERO CLIPPING, NEVER CUT OFF */}
      {dropdownMenu && (
        <>
          {/* Backdrop transparan agar klik di luar otomatis menutup menu */}
          <div
            className="fixed inset-0 z-[99998] bg-transparent"
            onClick={() => setDropdownMenu(null)}
          />

          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              position: "fixed",
              top: `${dropdownMenu.top}px`,
              left: `${dropdownMenu.left}px`,
              zIndex: 99999,
            }}
            className="w-56 bg-white border border-slate-200/90 rounded-2xl shadow-xl shadow-slate-900/10 py-1.5 text-xs text-slate-700 divide-y divide-slate-100 animate-fadeIn"
          >
            {/* Header Info */}
            <div className="px-3.5 py-1 text-[10px] text-slate-400 font-bold uppercase tracking-wider truncate">
              {dropdownMenu.biz.name}
            </div>

            {/* Group 1: Informasi & Akses */}
            <div className="py-1">
              <button
                onClick={() => {
                  setDetailModalBiz(dropdownMenu.biz);
                  setDropdownMenu(null);
                }}
                className="w-full px-3.5 py-2 text-left hover:bg-slate-50 flex items-center gap-2.5 font-medium transition-colors cursor-pointer"
              >
                <Eye className="w-3.5 h-3.5 text-[#00a4f4]" /> Lihat Detail Akun
              </button>

              <button
                onClick={() => {
                  handleImpersonate(dropdownMenu.biz.id);
                  setDropdownMenu(null);
                }}
                className="w-full px-3.5 py-2 text-left hover:bg-sky-50 text-[#00a4f4] flex items-center gap-2.5 font-bold transition-colors cursor-pointer"
              >
                <ExternalLink className="w-3.5 h-3.5" /> Buka Dashboard Toko
              </button>

              <button
                onClick={() => {
                  setResetPwdBiz(dropdownMenu.biz);
                  setNewPasswordInput("");
                  setDropdownMenu(null);
                }}
                className="w-full px-3.5 py-2 text-left hover:bg-slate-50 flex items-center gap-2.5 font-medium transition-colors cursor-pointer"
              >
                <KeyRound className="w-3.5 h-3.5 text-amber-500" /> Reset Password
              </button>
            </div>

            {/* Group 2: Langganan & Trial */}
            <div className="py-1">
              {dropdownMenu.biz.subscriptionStatus !== "ACTIVE" && (
                <button
                  onClick={() => {
                    handleActivate(dropdownMenu.biz);
                    setDropdownMenu(null);
                  }}
                  className="w-full px-3.5 py-2 text-left hover:bg-emerald-50 text-emerald-700 flex items-center gap-2.5 font-bold transition-colors cursor-pointer"
                >
                  <CheckCircle className="w-3.5 h-3.5 text-emerald-600" /> Aktifkan Langganan Resmi
                </button>
              )}

              <button
                onClick={() => {
                  setTrialModalBiz(dropdownMenu.biz);
                  setCustomTrialDate(
                    dropdownMenu.biz.trialEndsAt
                      ? new Date(dropdownMenu.biz.trialEndsAt).toISOString().split("T")[0]
                      : ""
                  );
                  setDropdownMenu(null);
                }}
                className="w-full px-3.5 py-2 text-left hover:bg-amber-50 text-amber-700 flex items-center gap-2.5 font-medium transition-colors cursor-pointer"
              >
                <Clock className="w-3.5 h-3.5 text-amber-500" /> Atur / Perpanjang Trial
              </button>

              {dropdownMenu.biz.isActive && (
                <button
                  onClick={() => {
                    handleDeactivate(dropdownMenu.biz);
                    setDropdownMenu(null);
                  }}
                  className="w-full px-3.5 py-2 text-left hover:bg-slate-50 text-slate-600 flex items-center gap-2.5 font-medium transition-colors cursor-pointer"
                >
                  <Power className="w-3.5 h-3.5 text-slate-400" /> Nonaktifkan Toko
                </button>
              )}
            </div>

            {/* Group 3: Delete */}
            <div className="py-1">
              <button
                onClick={() => {
                  handleDelete(dropdownMenu.biz);
                  setDropdownMenu(null);
                }}
                className="w-full px-3.5 py-2 text-left hover:bg-rose-50 text-rose-600 flex items-center gap-2.5 font-medium transition-colors cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" /> Hapus Toko
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
