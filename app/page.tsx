import Link from "next/link";
import Image from "next/image";
import { getCurrentUser } from "@/src/lib/auth";
import { redirect } from "next/navigation";
import {
  Store,
  Building2,
  ShoppingCart,
  ArrowRight,
  Zap,
  CheckCircle2,
  Package,
  Layers,
  ShieldCheck,
} from "lucide-react";

export default async function Home() {
  const user = await getCurrentUser();
  if (user) {
    redirect("/dashboard");
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col selection:bg-sky-100 selection:text-sky-900">
      {/* Top Navbar */}
      <header className="border-b border-slate-200/80 bg-white/95 backdrop-blur-md sticky top-0 z-50 shadow-2xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-[#00a4f4] to-blue-600 flex items-center justify-center shadow-md shadow-[#00a4f4]/25">
              <ShoppingCart className="w-5 h-5 text-white" />
            </div>
            <div>
              <span className="font-extrabold text-xl tracking-tight text-slate-900">
                Toko<span className="text-[#00a4f4]">&</span>Retail
              </span>
              <span className="ml-2 text-xs font-semibold px-2.5 py-0.5 rounded-full bg-sky-50 text-[#00a4f4] border border-sky-200">
                POS & Management
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/login"
              className="px-4 py-2 text-xs sm:text-sm font-semibold text-slate-700 hover:text-[#00a4f4] transition-colors"
            >
              Masuk
            </Link>
            <Link
              href="/register"
              className="px-4 py-2 text-xs sm:text-sm font-semibold rounded-full bg-[#00a4f4] hover:bg-[#0095de] text-white shadow-md shadow-[#00a4f4]/25 transition-all flex items-center gap-1.5"
            >
              Daftar Gratis <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 py-16 lg:py-24 flex flex-col items-center text-center">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-slate-200 text-slate-700 text-xs font-semibold shadow-2xs mb-6">
          <Zap className="w-4 h-4 text-[#00a4f4]" /> Platform Cerdas Operasional Toko & Ritel Modern
        </div>

        <h1 className="text-4xl sm:text-6xl font-black tracking-tight max-w-4xl leading-tight text-slate-900">
          Kelola Kasir POS & Rantai Pasok <br />
          <span className="bg-gradient-to-r from-[#00a4f4] via-blue-600 to-indigo-600 bg-clip-text text-transparent">
            Lebih Cepat, Rapi & Terpusat
          </span>
        </h1>

        <p className="mt-5 text-base sm:text-lg text-slate-600 max-w-2xl font-normal leading-relaxed">
          Satu sistem terpadu dengan 2 mode adaptif: <strong>Mode Toko</strong> untuk UMKM & warung sembako, serta <strong>Mode Retail</strong> untuk jaringan ritel modern multi-cabang & multi-gudang.
        </p>

        <div className="mt-8 flex flex-col sm:flex-row items-center gap-3.5 w-full sm:w-auto">
          <Link
            href="/login"
            className="w-full sm:w-auto px-8 py-3.5 rounded-full bg-[#00a4f4] hover:bg-[#0095de] text-white font-bold shadow-lg shadow-[#00a4f4]/30 transition-all flex items-center justify-center gap-2 text-sm sm:text-base"
          >
            Coba Demo 1-Klik <ArrowRight className="w-5 h-5" />
          </Link>
          <Link
            href="/register"
            className="w-full sm:w-auto px-8 py-3.5 rounded-full bg-white hover:bg-slate-100 border border-slate-300 text-slate-800 font-bold shadow-xs transition-all flex items-center justify-center gap-2 text-sm sm:text-base"
          >
            Daftarkan Usaha Anda
          </Link>
        </div>

        {/* 2 Category Showcase Cards */}
        <div className="mt-16 grid grid-cols-1 md:grid-cols-2 gap-6 w-full max-w-5xl text-left">
          {/* Card 1: Toko */}
          <div className="p-8 rounded-3xl bg-white border border-slate-200 shadow-sm hover:shadow-md hover:border-emerald-300 transition-all">
            <div className="w-12 h-12 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center mb-5">
              <Store className="w-6 h-6" />
            </div>
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-xl font-extrabold text-slate-900">1. Mode Toko (UMKM)</h3>
              <span className="text-xs px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 font-bold">
                Cepat & Simpel
              </span>
            </div>
            <p className="text-sm text-slate-600 mb-6">
              Didesain untuk warung, toko kelontong, sembako, dan butik. Mengutamakan kecepatan kasir POS kilat, kontrol stok barang toko otomatis, serta pencatatan kasbon pelanggan.
            </p>
            <ul className="space-y-3 text-xs sm:text-sm text-slate-700">
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" /> Kasir POS Kilat dengan Barcode & Pembayaran Tunai/QRIS
              </li>
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" /> Pemotongan Stok Otomatis & Notifikasi Stok Menipis
              </li>
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" /> Pembukuan Utang / Kasbon Pelanggan Tetap
              </li>
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" /> Cetak Struk Kasir & Ringkasan Penjualan Harian
              </li>
            </ul>
          </div>

          {/* Card 2: Retail */}
          <div className="p-8 rounded-3xl bg-white border border-slate-200 shadow-sm hover:shadow-md hover:border-sky-300 transition-all">
            <div className="w-12 h-12 rounded-2xl bg-sky-50 border border-sky-200 text-[#00a4f4] flex items-center justify-center mb-5">
              <Building2 className="w-6 h-6" />
            </div>
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-xl font-extrabold text-slate-900">2. Mode Retail (Enterprise)</h3>
              <span className="text-xs px-3 py-1 rounded-full bg-sky-50 text-sky-700 border border-sky-200 font-bold">
                Multi-Cabang & Gudang
              </span>
            </div>
            <p className="text-sm text-slate-600 mb-6">
              Didesain untuk distributor, jaringan ritel modern, dan multi-cabang dengan rantai pasok kompleks, multi-gudang, dan kontrol audit ketat.
            </p>
            <ul className="space-y-3 text-xs sm:text-sm text-slate-700">
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-[#00a4f4] shrink-0" /> Multi-Warehouse & Transfer Antar Gudang Terpusat
              </li>
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-[#00a4f4] shrink-0" /> Purchase Order (PO) Pemasok & Penerimaan Barang
              </li>
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-[#00a4f4] shrink-0" /> Shift Kasir Ketat (Modal Awal, Tutup Shift & Rekonsiliasi)
              </li>
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-[#00a4f4] shrink-0" /> Laporan Finansial Komprehensif & Audit Trail Lengkap
              </li>
            </ul>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white py-6 text-center text-xs text-slate-500 font-medium">
        Copyright &copy; SaaS SATAK-2026
      </footer>
    </div>
  );
}
