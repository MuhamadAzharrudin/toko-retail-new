"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Eye,
  EyeOff,
  AlertCircle,
  CheckCircle2,
  Loader2,
  X,
  Store,
  Sparkles,
} from "lucide-react";
import { loginAction } from "@/src/actions/auth";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);
    setLoading(true);

    try {
      const formData = new FormData();
      formData.set("email", email);
      formData.set("password", password);

      const res = await loginAction(formData);
      if (!res.success) {
        setErrorMsg(res.error || "Gagal masuk. Periksa kembali email dan kata sandi Anda.");
        setLoading(false);
        return;
      }

      setSuccessMsg("Berhasil masuk! Mengalihkan...");
      const targetUrl = res.redirectTo || "/dashboard";
      setTimeout(() => {
        window.location.href = targetUrl;
      }, 400);
    } catch {
      setErrorMsg("Terjadi gangguan koneksi. Silakan coba kembali.");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center p-3 sm:p-6 lg:p-8 bg-slate-50 text-slate-900">
      {/* Main Card Frame */}
      <div className="relative w-full max-w-5xl bg-white rounded-[32px] sm:rounded-[38px] shadow-[0_20px_60px_-15px_rgba(15,23,42,0.12)] border border-slate-200/90 overflow-hidden flex flex-col md:flex-row p-3 sm:p-4 gap-4 md:min-h-[620px]">
        
        {/* Close / Return to Home Button */}
        <Link
          href="/"
          className="absolute top-6 right-6 z-30 w-8 h-8 rounded-full bg-slate-100 text-slate-600 flex items-center justify-center hover:bg-slate-200 hover:text-slate-900 transition-colors shadow-xs"
          title="Tutup / Kembali ke Beranda"
        >
          <X className="w-4 h-4 stroke-[2.5]" />
        </Link>

        {/* LEFT PANEL: Blue Gradient Card matching desainlogin.jpeg */}
        <div className="w-full md:w-[48%] bg-gradient-to-b from-[#2a6ae8] via-[#1b58db] to-[#1242bd] text-white p-6 sm:p-9 flex flex-col justify-between rounded-[26px] relative overflow-hidden min-h-[460px] md:min-h-full">
          {/* Subtle Ambient Light Effect */}
          <div className="absolute -top-24 -left-24 w-72 h-72 rounded-full bg-white/10 blur-3xl pointer-events-none" />
          <div className="absolute -bottom-24 -right-24 w-72 h-72 rounded-full bg-sky-400/20 blur-3xl pointer-events-none" />

          {/* Top Brand / Logo */}
          <div className="relative z-10">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-white/20 backdrop-blur-md flex items-center justify-center text-white border border-white/25 shadow-xs">
                <Store className="w-4 h-4" />
              </div>
              <span className="font-extrabold text-lg tracking-tight text-white">
                Toko<span className="text-sky-300">&</span>Retail
              </span>
            </div>
          </div>

          {/* Middle Typography Section */}
          <div className="relative z-10 my-auto py-8">
            <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/15 backdrop-blur-md border border-white/20 text-xs font-semibold text-white w-fit shadow-xs mb-3">
              <span>Platform Toko & Retail</span>
              <Sparkles className="w-3.5 h-3.5 text-amber-300 fill-amber-300" />
            </div>

            <h2 className="text-3xl sm:text-4xl font-black text-white tracking-tight leading-tight">
              Start your Journey
            </h2>

            <p className="text-xs sm:text-sm text-blue-100/90 leading-relaxed mt-2.5 max-w-sm font-normal">
              Solusi cerdas operasional kasir POS, manajemen inventaris multi-gudang, dan pembukuan terpadu untuk Toko UMKM dan Retail modern.
            </p>
          </div>

          {/* Bottom 3 Steps Progression Cards */}
          <div className="relative z-10 grid grid-cols-3 gap-2 sm:gap-2.5 mt-auto">
            {/* Step 1: Active (Solid White Card) */}
            <div className="bg-white rounded-2xl p-3 sm:p-3.5 shadow-lg flex flex-col justify-between h-24 sm:h-28 text-slate-800">
              <div className="w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-[#1b58db] text-white text-[10px] sm:text-[11px] font-black flex items-center justify-center shadow-xs">
                1
              </div>
              <div>
                <div className="text-[11px] sm:text-xs font-extrabold text-slate-900 leading-snug">
                  Masuk ke akun
                </div>
              </div>
            </div>

            {/* Step 2: Frosted Glass */}
            <div className="bg-white/10 backdrop-blur-md border border-white/15 rounded-2xl p-3 sm:p-3.5 flex flex-col justify-between h-24 sm:h-28 text-white">
              <div className="w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-white/20 text-white text-[10px] sm:text-[11px] font-bold flex items-center justify-center">
                2
              </div>
              <div>
                <div className="text-[11px] sm:text-xs font-medium text-blue-100 leading-snug">
                  Pilih Toko / Retail
                </div>
              </div>
            </div>

            {/* Step 3: Frosted Glass */}
            <div className="bg-white/10 backdrop-blur-md border border-white/15 rounded-2xl p-3 sm:p-3.5 flex flex-col justify-between h-24 sm:h-28 text-white">
              <div className="w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-white/20 text-white text-[10px] sm:text-[11px] font-bold flex items-center justify-center">
                3
              </div>
              <div>
                <div className="text-[11px] sm:text-xs font-medium text-blue-100 leading-snug">
                  Mulai Kasir POS
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT PANEL: Clean White Form Area */}
        <div className="flex-1 p-6 sm:p-10 md:p-12 flex flex-col justify-between bg-white">
          <div className="w-full max-w-sm mx-auto my-auto">
            {/* Header Titles */}
            <div className="text-center mb-7">
              <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                Masuk ke Akun
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 mt-1">
                Masukkan email dan password untuk melanjutkan
              </p>
            </div>

            {/* Error & Success Feedback */}
            {errorMsg && (
              <div className="mb-4 p-3 rounded-2xl bg-rose-50 border border-rose-200 flex items-start gap-2 text-xs text-rose-700">
                <AlertCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                <span className="font-semibold">{errorMsg}</span>
              </div>
            )}

            {successMsg && (
              <div className="mb-4 p-3 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-start gap-2 text-xs text-emerald-700">
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                <span className="font-semibold">{successMsg}</span>
              </div>
            )}

            {/* Login Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Email Bisnis
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nama@bisnisanda.com"
                  className="w-full px-4 py-3 rounded-2xl bg-slate-50 border border-slate-200 text-xs sm:text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:bg-white focus:border-[#1b58db] focus:ring-3 focus:ring-[#1b58db]/15 transition-all"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-bold text-slate-700">
                    Kata Sandi
                  </label>
                  <span className="text-[11px] text-slate-400">
                    Min. 6 karakter
                  </span>
                </div>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Masukkan kata sandi..."
                    className="w-full pl-4 pr-11 py-3 rounded-2xl bg-slate-50 border border-slate-200 text-xs sm:text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:bg-white focus:border-[#1b58db] focus:ring-3 focus:ring-[#1b58db]/15 transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-4 flex items-center text-slate-400 hover:text-slate-600 focus:outline-none cursor-pointer"
                    aria-label="Toggle password"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Remember Me */}
              <div className="flex items-center justify-between text-xs px-1 pt-0.5">
                <label className="flex items-center gap-2 cursor-pointer select-none text-slate-600">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="w-4 h-4 rounded text-[#1b58db] focus:ring-[#1b58db] border-slate-300 cursor-pointer"
                  />
                  <span className="font-medium">Ingat saya</span>
                </label>
              </div>

              {/* Submit Pill Button (Continue Style) */}
              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 px-6 rounded-2xl bg-[#1b58db] hover:bg-[#1546b3] text-white font-extrabold text-xs sm:text-sm shadow-md shadow-[#1b58db]/25 transition-all disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2 mt-2 cursor-pointer"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Memproses Masuk...</span>
                  </>
                ) : (
                  <span>Lanjutkan (Masuk)</span>
                )}
              </button>
            </form>

            {/* Bottom Switch Link */}
            <div className="mt-5 text-center text-xs text-slate-500">
              Belum memiliki akun?{" "}
              <Link
                href="/register"
                className="font-bold text-[#1b58db] hover:underline"
              >
                Daftar Akun Baru
              </Link>
            </div>
          </div>

          {/* Unified Copyright Footer */}
          <div className="text-center text-[11px] text-slate-400 font-medium pt-6">
            Copyright &copy; SaaS SATAK-2026
          </div>
        </div>

      </div>
    </div>
  );
}
