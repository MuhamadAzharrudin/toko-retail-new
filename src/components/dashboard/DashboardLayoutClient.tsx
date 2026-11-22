"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { logoutAction, switchBusinessAction } from "@/src/actions/auth";
import {
  ShoppingCart,
  LayoutDashboard,
  Package,
  Users,
  Store,
  Building2,
  Settings,
  LogOut,
  Warehouse,
  Truck,
  FileText,
  Clock,
  Sparkles,
  Wallet,
  ShieldCheck,
  AlertTriangle,
  Tags,
  PackagePlus,
  PackageMinus,
  BookOpen,
  X,
  ChevronRight,
  RotateCcw,
  BarChart3,
  Grid,
  Check,
} from "lucide-react";

interface DashboardLayoutClientProps {
  user: {
    id: string;
    name: string;
    email: string;
    isSuperAdmin: boolean;
  };
  business: {
    id: string;
    name: string;
    slug: string;
    businessType: "STORE" | "RETAIL";
    subscriptionStatus: string;
    trialEndsAt: string | null;
  };
  allBusinesses: {
    id: string;
    name: string;
    businessType: string;
  }[];
  isTrial: boolean;
  isTrialExpired: boolean;
  remainingTrialDays: number;
  children: React.ReactNode;
}

export default function DashboardLayoutClient({
  user,
  business,
  allBusinesses,
  isTrial,
  isTrialExpired,
  remainingTrialDays,
  children,
}: DashboardLayoutClientProps) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const pathname = usePathname();
  const isStore = business.businessType === "STORE";

  // Auto close mobile bottom sheet on route change
  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [pathname]);

  // Lock body scroll when mobile sheet is open
  useEffect(() => {
    if (isMobileMenuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isMobileMenuOpen]);

  const isActiveLink = (path: string) => {
    if (path === "/dashboard") return pathname === "/dashboard";
    return pathname.startsWith(path);
  };

  const navLinkClass = (path: string) => {
    const active = isActiveLink(path);
    return `flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all ${
      active
        ? "bg-[#00a4f4] text-white shadow-sm shadow-[#00a4f4]/25"
        : "text-slate-700 hover:text-[#00a4f4] hover:bg-sky-50/70"
    }`;
  };

  // Grid items for the modern bottom sheet
  const menuGridItems = isStore
    ? [
        {
          label: "Master Produk",
          desc: "Katalog & Stok",
          href: "/dashboard/products",
          icon: Package,
          color: "text-sky-600 bg-sky-50 border-sky-200",
        },
        {
          label: "Kategori Produk",
          desc: "Pengelompokan",
          href: "/dashboard/categories",
          icon: Tags,
          color: "text-indigo-600 bg-indigo-50 border-indigo-200",
        },
        {
          label: "Restok Masuk",
          desc: "Kulakan Cepat",
          href: "/dashboard/stock-in",
          icon: PackagePlus,
          color: "text-emerald-600 bg-emerald-50 border-emerald-200",
        },
        {
          label: "Barang Rusak",
          desc: "Basi / Prive",
          href: "/dashboard/stock-out",
          icon: PackageMinus,
          color: "text-rose-600 bg-rose-50 border-rose-200",
        },
        {
          label: "Supplier Grosir",
          desc: "Chat WhatsApp",
          href: "/dashboard/suppliers",
          icon: Truck,
          color: "text-teal-600 bg-teal-50 border-teal-200",
        },
        {
          label: "Pelanggan & Kasbon",
          desc: "Catatan Piutang",
          href: "/dashboard/customers",
          icon: Users,
          color: "text-amber-600 bg-amber-50 border-amber-200",
        },
        {
          label: "Biaya Operasional",
          desc: "Listrik, Sewa, Gaji",
          href: "/dashboard/expenses",
          icon: Wallet,
          color: "text-orange-600 bg-orange-50 border-orange-200",
        },
        {
          label: "Laporan Penjualan",
          desc: "Omset & Keuntungan",
          href: "/dashboard/reports",
          icon: BarChart3,
          color: "text-blue-600 bg-blue-50 border-blue-200",
        },
        {
          label: "Buku Panduan",
          desc: "Panduan Toko",
          href: "/dashboard/guide",
          icon: BookOpen,
          color: "text-purple-600 bg-purple-50 border-purple-200",
        },
        {
          label: "Pengaturan Struk",
          desc: "Ukuran Kertas 58mm",
          href: "/dashboard/settings",
          icon: Settings,
          color: "text-slate-600 bg-slate-100 border-slate-200",
        },
      ]
    : [
        {
          label: "Master Produk",
          desc: "Katalog & Stok",
          href: "/dashboard/products",
          icon: Package,
          color: "text-sky-600 bg-sky-50 border-sky-200",
        },
        {
          label: "Kategori Produk",
          desc: "Pengelompokan",
          href: "/dashboard/categories",
          icon: Tags,
          color: "text-indigo-600 bg-indigo-50 border-indigo-200",
        },
        {
          label: "Gudang & Transfer",
          desc: "Surat Jalan Mutasi",
          href: "/dashboard/warehouses",
          icon: Warehouse,
          color: "text-blue-600 bg-blue-50 border-blue-200",
        },
        {
          label: "Pengadaan (PO)",
          desc: "Purchase Order",
          href: "/dashboard/purchasing",
          icon: FileText,
          color: "text-amber-600 bg-amber-50 border-amber-200",
        },
        {
          label: "Retur Barang",
          desc: "Klaim ke Vendor",
          href: "/dashboard/stock-out",
          icon: RotateCcw,
          color: "text-rose-600 bg-rose-50 border-rose-200",
        },
        {
          label: "Shift Kasir",
          desc: "Modal Laci Kasir",
          href: "/dashboard/shifts",
          icon: Clock,
          color: "text-emerald-600 bg-emerald-50 border-emerald-200",
        },
        {
          label: "Member & CRM",
          desc: "Database Pelanggan",
          href: "/dashboard/customers",
          icon: Users,
          color: "text-teal-600 bg-teal-50 border-teal-200",
        },
        {
          label: "Biaya Operasional",
          desc: "Beban Toko Cabang",
          href: "/dashboard/expenses",
          icon: Wallet,
          color: "text-orange-600 bg-orange-50 border-orange-200",
        },
        {
          label: "Laporan Retail",
          desc: "Omset & Pajak PPN",
          href: "/dashboard/reports",
          icon: BarChart3,
          color: "text-sky-600 bg-sky-50 border-sky-200",
        },
        {
          label: "Buku Panduan",
          desc: "Manual SOP Retail",
          href: "/dashboard/guide",
          icon: BookOpen,
          color: "text-purple-600 bg-purple-50 border-purple-200",
        },
        {
          label: "Pengaturan Retail",
          desc: "Struk 80mm & Profil",
          href: "/dashboard/settings",
          icon: Settings,
          color: "text-slate-600 bg-slate-100 border-slate-200",
        },
      ];

  // Reusable Nav Content for Desktop Sidebar
  const renderDesktopNavContent = () => (
    <div className="flex-1 overflow-y-auto p-3 space-y-4">
      {/* Group 1: Menu Utama */}
      <div className="space-y-1">
        <div className="px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
          Menu Utama
        </div>

        <Link href="/dashboard" className={navLinkClass("/dashboard")}>
          <LayoutDashboard className="w-4 h-4 shrink-0" /> Ringkasan Dashboard
        </Link>

        <Link
          href="/pos"
          className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-[#00a4f4] to-blue-600 hover:brightness-105 shadow-sm shadow-[#00a4f4]/30 transition-all"
        >
          <ShoppingCart className="w-4 h-4 shrink-0" /> Buka Kasir POS
        </Link>
      </div>

      {/* Group 2: Katalog Produk */}
      <div className="space-y-1">
        <div className="px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
          Katalog & Kategori
        </div>

        <Link href="/dashboard/products" className={navLinkClass("/dashboard/products")}>
          <Package className="w-4 h-4 shrink-0" /> Master Produk & Stok
        </Link>

        <Link href="/dashboard/categories" className={navLinkClass("/dashboard/categories")}>
          <Tags className="w-4 h-4 shrink-0" /> Kategori Produk
        </Link>
      </div>

      {/* Group 3: Logistik & Inventori (Adaptif Toko vs Retail) */}
      <div className="space-y-1">
        <div className="px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
          {isStore ? "Kulakan & Stok Toko" : "Logistik & Gudang Retail"}
        </div>

        {isStore ? (
          <>
            <Link href="/dashboard/stock-in" className={navLinkClass("/dashboard/stock-in")}>
              <PackagePlus className="w-4 h-4 text-emerald-600 shrink-0" /> Restok Barang Masuk
            </Link>

            <Link href="/dashboard/stock-out" className={navLinkClass("/dashboard/stock-out")}>
              <PackageMinus className="w-4 h-4 text-rose-500 shrink-0" /> Barang Rusak & Keluar
            </Link>

            <Link href="/dashboard/suppliers" className={navLinkClass("/dashboard/suppliers")}>
              <Truck className="w-4 h-4 text-sky-600 shrink-0" /> Pemasok Grosir (WhatsApp)
            </Link>
          </>
        ) : (
          <>
            <Link href="/dashboard/warehouses" className={navLinkClass("/dashboard/warehouses")}>
              <Warehouse className="w-4 h-4 shrink-0" /> Gudang & Transfer Stok
            </Link>

            <Link href="/dashboard/purchasing" className={navLinkClass("/dashboard/purchasing")}>
              <FileText className="w-4 h-4 shrink-0" /> Pembelian & Supplier (PO)
            </Link>

            <Link href="/dashboard/stock-out" className={navLinkClass("/dashboard/stock-out")}>
              <RotateCcw className="w-4 h-4 shrink-0 text-rose-500" /> Retur & Barang Rusak
            </Link>

            <Link href="/dashboard/shifts" className={navLinkClass("/dashboard/shifts")}>
              <Clock className="w-4 h-4 shrink-0" /> Shift Kasir
            </Link>
          </>
        )}
      </div>

      {/* Group 4: Relasi & Keuangan */}
      <div className="space-y-1">
        <div className="px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
          {isStore ? "Pelanggan & Kasbon" : "Relasi & Finansial"}
        </div>

        <Link href="/dashboard/customers" className={navLinkClass("/dashboard/customers")}>
          <Users className="w-4 h-4 shrink-0" />
          {isStore ? "Pelanggan & Kasbon" : "CRM & Member Pelanggan"}
        </Link>

        <Link href="/dashboard/expenses" className={navLinkClass("/dashboard/expenses")}>
          <Wallet className="w-4 h-4 shrink-0" /> Biaya Operasional
        </Link>

        <Link href="/dashboard/reports" className={navLinkClass("/dashboard/reports")}>
          <BarChart3 className="w-4 h-4 shrink-0" /> Laporan Penjualan
        </Link>
      </div>

      {/* Group 5: Panduan & Pengaturan */}
      <div className="space-y-1">
        <div className="px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
          Panduan & Sistem
        </div>

        <Link href="/dashboard/guide" className={navLinkClass("/dashboard/guide")}>
          <BookOpen className="w-4 h-4 text-[#00a4f4] shrink-0" />
          {isStore ? "Buku Panduan Toko" : "Manual SOP Retail"}
        </Link>

        <Link href="/dashboard/settings" className={navLinkClass("/dashboard/settings")}>
          <Settings className="w-4 h-4 shrink-0" /> Pengaturan Bisnis & Struk
        </Link>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col md:flex-row">
      {/* 1. MOBILE TOP HEADER (Ramping, Bersih, TANPA Hamburger Menu Garis Tiga) */}
      <header className="md:hidden sticky top-0 z-30 h-14 bg-white/95 backdrop-blur-md border-b border-slate-200/90 px-4 flex items-center justify-between shadow-2xs">
        {/* Brand & Store Name Left (No hamburger button) */}
        <Link href="/dashboard" className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-[#00a4f4] to-blue-600 flex items-center justify-center text-white font-black text-xs shadow-sm shadow-[#00a4f4]/20 shrink-0">
            <ShoppingCart className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <div className="font-extrabold text-xs text-slate-900 leading-tight truncate">
              {business.name}
            </div>
            <div className="flex items-center gap-1.5 mt-0.5">
              <span
                className={`text-[9px] font-bold px-1.5 py-0.2 rounded-md ${
                  isStore
                    ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                    : "bg-sky-50 text-sky-700 border border-sky-200"
                }`}
              >
                {isStore ? "Toko (UMKM)" : "Retail Modern"}
              </span>
            </div>
          </div>
        </Link>

        {/* Right Status / Superadmin */}
        <div className="flex items-center gap-2 shrink-0">
          {user.isSuperAdmin && (
            <Link
              href="/admin"
              className="p-1.5 rounded-xl bg-sky-50 text-[#00a4f4] border border-sky-200 text-xs font-bold"
              title="Superadmin"
            >
              <ShieldCheck className="w-4 h-4" />
            </Link>
          )}

          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-100 text-[10px] font-bold text-slate-600">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>Aktif</span>
          </div>
        </div>
      </header>

      {/* 2. MODERN BOTTOM SHEET DRAWER (Muncul dari Bawah saat 'Menu' diklik) */}
      {isMobileMenuOpen && (
        <div className="md:hidden fixed inset-0 z-50 flex items-end">
          {/* Backdrop Transparan Blur */}
          <div
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs transition-opacity animate-fadeIn"
            onClick={() => setIsMobileMenuOpen(false)}
          />

          {/* Bottom Sheet Container */}
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-h-[88vh] bg-white rounded-t-[32px] shadow-2xl z-50 flex flex-col animate-in slide-in-from-bottom duration-300 overflow-hidden"
          >
            {/* Drag Handle Bar */}
            <div className="w-12 h-1.5 bg-slate-300 rounded-full mx-auto mt-3 mb-1 shrink-0" />

            {/* Sheet Header */}
            <div className="px-5 py-3 border-b border-slate-100 flex items-center justify-between shrink-0">
              <div>
                <h3 className="font-black text-sm text-slate-900 tracking-tight">
                  Semua Menu & Fitur {isStore ? "Toko" : "Retail"}
                </h3>
                <p className="text-[10px] text-slate-400">
                  Pilih fitur bisnis yang ingin Anda kelola
                </p>
              </div>

              <button
                onClick={() => setIsMobileMenuOpen(false)}
                className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 flex items-center justify-center transition-colors cursor-pointer"
                title="Tutup Sheet"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Store & User Profile Summary Card */}
            <div className="p-4 border-b border-slate-100 bg-slate-50/70 shrink-0">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-9 h-9 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-[#00a4f4] shrink-0 shadow-2xs font-bold text-xs">
                    {user.name.slice(0, 2).toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <div className="font-extrabold text-xs text-slate-900 truncate">
                      {business.name}
                    </div>
                    <div className="text-[10px] text-slate-500 truncate">
                      {user.name} ({user.email})
                    </div>
                  </div>
                </div>

                <span
                  className={`text-[9px] font-black px-2 py-0.5 rounded-full shrink-0 ${
                    isStore
                      ? "bg-emerald-100 text-emerald-800"
                      : "bg-sky-100 text-sky-800"
                  }`}
                >
                  {isStore ? "UMKM" : "RETAIL"}
                </span>
              </div>

              {/* Workspace Switcher if multiple */}
              {allBusinesses.length > 1 && (
                <div className="mt-2.5 pt-2 border-t border-slate-200/80">
                  <div className="text-[10px] text-slate-500 mb-1 font-semibold">Ganti Toko:</div>
                  <div className="flex flex-wrap gap-1">
                    {allBusinesses
                      .filter((b) => b.id !== business.id)
                      .map((other) => (
                        <form key={other.id} action={switchBusinessAction.bind(null, other.id)}>
                          <button
                            type="submit"
                            className="text-[10px] font-bold text-slate-700 px-2.5 py-1 rounded-lg bg-white border border-slate-200 hover:bg-slate-100 transition-colors"
                          >
                            {other.name} ({other.businessType})
                          </button>
                        </form>
                      ))}
                  </div>
                </div>
              )}
            </div>

            {/* Sheet Body: Modern App Icons Grid (2 Columns on mobile for clean touch targets) */}
            <div className="flex-1 overflow-y-auto p-4 grid grid-cols-2 gap-2.5">
              {menuGridItems.map((item, idx) => {
                const Icon = item.icon;
                const active = isActiveLink(item.href);

                return (
                  <Link
                    key={idx}
                    href={item.href}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className={`p-3 rounded-2xl border transition-all flex items-center gap-3 active:scale-95 ${
                      active
                        ? "bg-sky-50/80 border-[#00a4f4] ring-2 ring-[#00a4f4]/20 shadow-xs"
                        : "bg-white border-slate-200/90 hover:bg-slate-50 shadow-2xs"
                    }`}
                  >
                    <div
                      className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 ${item.color}`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <div className="font-extrabold text-xs text-slate-900 truncate">
                        {item.label}
                      </div>
                      <div className="text-[10px] text-slate-400 truncate font-medium">
                        {item.desc}
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>

            {/* Sheet Footer: Logout Button */}
            <div className="p-4 border-t border-slate-100 bg-slate-50/80 shrink-0">
              <form action={logoutAction}>
                <button
                  type="submit"
                  className="w-full py-2.5 px-4 rounded-xl bg-white border border-slate-300 hover:bg-rose-50 hover:text-rose-600 text-slate-700 text-xs font-bold transition-all flex items-center justify-center gap-2 shadow-2xs cursor-pointer active:scale-98"
                >
                  <LogOut className="w-4 h-4 text-rose-500" />
                  <span>Keluar dari Akun Bisnis</span>
                </button>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* 3. DESKTOP SIDEBAR (Permanen di Sisi Kiri untuk Layar Lebar md:flex) */}
      <aside className="hidden md:flex flex-col md:w-64 md:sticky md:top-0 md:h-screen bg-white border-r border-slate-200 shrink-0 shadow-2xs select-none">
        {/* Brand Header */}
        <div className="p-4 border-b border-slate-200">
          <div className="flex items-center gap-2.5 mb-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-[#00a4f4] to-blue-600 flex items-center justify-center shadow-md shadow-[#00a4f4]/20 text-white">
              <ShoppingCart className="w-5 h-5" />
            </div>
            <div>
              <div className="font-black text-base tracking-tight text-slate-900">
                Toko<span className="text-[#00a4f4]">&</span>Retail
              </div>
              <div className="text-[10px] text-slate-400 font-semibold">POS & Management</div>
            </div>
          </div>

          {/* Active Business Info Card */}
          <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200/80">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Workspace Aktif
              </span>
              <span
                className={`text-[9px] font-extrabold px-2 py-0.5 rounded-full ${
                  isStore
                    ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                    : "bg-sky-50 text-sky-700 border border-sky-200"
                }`}
              >
                {isStore ? "Toko (UMKM)" : "Retail"}
              </span>
            </div>
            <div className="font-black text-xs text-slate-900 truncate flex items-center gap-1.5">
              {isStore ? (
                <Store className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              ) : (
                <Building2 className="w-3.5 h-3.5 text-[#00a4f4] shrink-0" />
              )}
              <span className="truncate">{business.name}</span>
            </div>

            {/* Switcher Form for multiple businesses */}
            {allBusinesses.length > 1 && (
              <div className="mt-2.5 pt-2 border-t border-slate-200">
                <div className="text-[10px] text-slate-400 mb-1 font-semibold">Ganti Workspace:</div>
                <div className="space-y-1">
                  {allBusinesses
                    .filter((b) => b.id !== business.id)
                    .map((other) => (
                      <form key={other.id} action={switchBusinessAction.bind(null, other.id)}>
                        <button
                          type="submit"
                          className="w-full text-left text-[11px] text-slate-600 hover:text-slate-900 px-2.5 py-1 rounded-lg bg-white hover:bg-slate-100 border border-slate-200 transition-colors flex items-center justify-between"
                        >
                          <span className="truncate font-medium">{other.name}</span>
                          <span className="text-[9px] uppercase font-bold text-slate-400">
                            {other.businessType}
                          </span>
                        </button>
                      </form>
                    ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Desktop Nav Links */}
        {renderDesktopNavContent()}

        {/* User Profile & Logout Desktop */}
        <div className="p-3 border-t border-slate-200 bg-slate-50">
          <div className="flex items-center justify-between mb-2 px-1">
            <div className="min-w-0">
              <div className="font-bold text-xs text-slate-900 truncate">{user.name}</div>
              <div className="text-[10px] text-slate-400 font-mono truncate">{user.email}</div>
            </div>
          </div>

          <form action={logoutAction}>
            <button
              type="submit"
              className="w-full py-2 px-3 rounded-xl bg-white border border-slate-300 hover:bg-rose-50 hover:text-rose-600 text-slate-700 text-xs font-bold transition-colors flex items-center justify-center gap-1.5 shadow-2xs"
            >
              <LogOut className="w-3.5 h-3.5" /> Keluar dari Akun
            </button>
          </form>
        </div>
      </aside>

      {/* 4. MAIN CONTENT AREA */}
      <main className="flex-1 min-w-0 flex flex-col min-h-screen pb-28 md:pb-0">
        {/* Top Header Desktop (Hidden on Mobile) */}
        <header className="hidden md:flex h-14 border-b border-slate-200 bg-white/90 backdrop-blur-md px-6 items-center justify-between sticky top-0 z-20 shadow-2xs">
          <div className="flex items-center gap-2 text-xs text-slate-500 font-medium">
            <span>Portal Toko&Retail</span>
            <span>/</span>
            <span className="capitalize font-bold text-slate-800">
              {pathname === "/dashboard"
                ? "Ringkasan Bisnis"
                : pathname.replace("/dashboard/", "").replace("-", " ")}
            </span>
          </div>

          <div className="flex items-center gap-3">
            {user.isSuperAdmin && (
              <Link
                href="/admin"
                className="px-3 py-1.5 rounded-full bg-sky-50 text-[#00a4f4] border border-sky-200 text-xs font-bold hover:bg-sky-100 transition-colors flex items-center gap-1.5"
              >
                <ShieldCheck className="w-3.5 h-3.5" /> Superadmin Portal
              </Link>
            )}

            <Link
              href="/pos"
              className="px-3.5 py-1.5 rounded-full bg-[#00a4f4] hover:bg-[#0095de] text-white text-xs font-bold shadow-md shadow-[#00a4f4]/25 transition-all flex items-center gap-1.5"
            >
              <ShoppingCart className="w-3.5 h-3.5" /> Buka Kasir POS
            </Link>
          </div>
        </header>

        {/* Free Trial Banner / Expired Banner */}
        {isTrial && (
          isTrialExpired ? (
            <div
              suppressHydrationWarning
              className="bg-rose-50 border-b border-rose-200 px-4 sm:px-6 py-2.5 text-xs text-rose-900 flex items-center justify-between shadow-2xs"
            >
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
                <span>
                  <strong>Masa Percobaan 7 Hari Telah Selesai:</strong> Akses operasional toko dibatasi. Hubungi Superadmin platform untuk aktivasi paket langganan resmi.
                </span>
              </div>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-100 text-rose-800 border border-rose-300 shrink-0">
                TRIAL EXPIRED
              </span>
            </div>
          ) : (
            <div
              suppressHydrationWarning
              className="bg-amber-50/90 border-b border-amber-200 px-4 sm:px-6 py-2 text-xs text-amber-900 flex items-center justify-between shadow-2xs"
            >
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-amber-600 shrink-0" />
                <span>
                  <strong>Masa Percobaan 7 Hari Aktif:</strong> Sisa <strong>{remainingTrialDays} hari lagi</strong>. Akses penuh kasir & seluruh fitur bisnis tersedia.
                </span>
              </div>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white text-amber-700 border border-amber-200 shrink-0">
                TRIAL AKTIF
              </span>
            </div>
          )
        )}

        {/* Page Children Content: Langsung Tampil di Atas pada Mobile dengan padding bawah aman dari Bottom Bar */}
        <div className="flex-1 p-4 sm:p-6 pb-24 md:pb-6">{children}</div>

        {/* Footer (Desktop & Mobile) */}
        <footer className="border-t border-slate-200/80 bg-white py-3.5 px-6 text-center text-xs text-slate-500 font-medium">
          Copyright &copy; SaaS SATAK-2026
        </footer>
      </main>

      {/* 5. INTERACTIVE MOBILE BOTTOM NAVIGATION BAR: 'KASIR' TEPAT DI TENGAH-TENGAH */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200/90 pt-1.5 pb-3 px-3 flex items-center justify-between shadow-[0_-4px_25px_rgba(0,0,0,0.08)] select-none">
        {/* Slot 1: Beranda */}
        <Link
          href="/dashboard"
          className={`flex-1 flex flex-col items-center gap-1 py-1 transition-all active:scale-90 ${
            pathname === "/dashboard"
              ? "text-[#00a4f4] font-bold"
              : "text-slate-400 hover:text-slate-600"
          }`}
        >
          <div className="relative">
            <LayoutDashboard className={`w-5 h-5 transition-transform ${pathname === "/dashboard" ? "scale-110" : ""}`} />
            {pathname === "/dashboard" && (
              <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-[#00a4f4]" />
            )}
          </div>
          <span className="text-[10px] leading-tight">Beranda</span>
        </Link>

        {/* Slot 2: Master Produk */}
        <Link
          href="/dashboard/products"
          className={`flex-1 flex flex-col items-center gap-1 py-1 transition-all active:scale-90 ${
            pathname.startsWith("/dashboard/products")
              ? "text-[#00a4f4] font-bold"
              : "text-slate-400 hover:text-slate-600"
          }`}
        >
          <div className="relative">
            <Package className={`w-5 h-5 transition-transform ${pathname.startsWith("/dashboard/products") ? "scale-110" : ""}`} />
            {pathname.startsWith("/dashboard/products") && (
              <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-[#00a4f4]" />
            )}
          </div>
          <span className="text-[10px] leading-tight">Produk</span>
        </Link>

        {/* Slot 3: KASIR POS BERADA TEPAT DI TENGAH-TENGAH (Elevated Hero Button) */}
        <div className="flex-1 flex justify-center -mt-6">
          <Link
            href="/pos"
            className="w-14 h-14 rounded-full bg-gradient-to-tr from-[#00a4f4] via-[#0095de] to-blue-600 text-white flex flex-col items-center justify-center shadow-lg shadow-[#00a4f4]/45 ring-4 ring-white active:scale-90 transition-all hover:brightness-105 group"
            title="Buka Kasir POS"
          >
            <ShoppingCart className="w-5 h-5 group-hover:scale-110 transition-transform" />
            <span className="text-[9px] font-black uppercase tracking-wider mt-0.5">Kasir</span>
          </Link>
        </div>

        {/* Slot 4: Stok / Gudang */}
        <Link
          href={isStore ? "/dashboard/stock-in" : "/dashboard/warehouses"}
          className={`flex-1 flex flex-col items-center gap-1 py-1 transition-all active:scale-90 ${
            pathname.startsWith("/dashboard/stock-in") || pathname.startsWith("/dashboard/warehouses")
              ? "text-[#00a4f4] font-bold"
              : "text-slate-400 hover:text-slate-600"
          }`}
        >
          <div className="relative">
            {isStore ? (
              <PackagePlus className={`w-5 h-5 transition-transform ${pathname.startsWith("/dashboard/stock-in") ? "scale-110" : ""}`} />
            ) : (
              <Warehouse className={`w-5 h-5 transition-transform ${pathname.startsWith("/dashboard/warehouses") ? "scale-110" : ""}`} />
            )}
            {(pathname.startsWith("/dashboard/stock-in") || pathname.startsWith("/dashboard/warehouses")) && (
              <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-[#00a4f4]" />
            )}
          </div>
          <span className="text-[10px] leading-tight">{isStore ? "Restok" : "Gudang"}</span>
        </Link>

        {/* Slot 5: Menu Fitur Lengkap (Buka Modern Bottom Sheet) */}
        <button
          onClick={() => setIsMobileMenuOpen(true)}
          className={`flex-1 flex flex-col items-center gap-1 py-1 transition-all active:scale-90 cursor-pointer ${
            isMobileMenuOpen
              ? "text-[#00a4f4] font-bold"
              : "text-slate-400 hover:text-slate-600"
          }`}
        >
          <div className="relative">
            <Grid className={`w-5 h-5 transition-transform ${isMobileMenuOpen ? "scale-110 text-[#00a4f4]" : ""}`} />
            {isMobileMenuOpen && (
              <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-[#00a4f4]" />
            )}
          </div>
          <span className="text-[10px] leading-tight">Menu</span>
        </button>
      </nav>
    </div>
  );
}