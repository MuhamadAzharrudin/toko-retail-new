"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Eye,
  EyeOff,
  AlertCircle,
  CheckCircle2,
  Loader2,
  X,
  Store,
  Building2,
  ArrowRight,
  ArrowLeft,
  Check,
  Sparkles,
  Phone,
} from "lucide-react";
import { registerAction } from "@/src/actions/auth";

export default function RegisterPage() {
  const router = useRouter();
  const [step, setStep] = useState<1 | 2 | 3>(1);

  // Form State
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [businessType, setBusinessType] = useState<"STORE" | "RETAIL">("STORE");
  const [businessName, setBusinessName] = useState("");
  const [businessAddress, setBusinessAddress] = useState("");
  const [businessPhone, setBusinessPhone] = useState("");
  const [terms, setTerms] = useState(false);

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Password criteria
  const isPasswordValid = password.length >= 6;
  const isConfirmMatch = password === confirmPassword && confirmPassword.length > 0;

  const handleNextStep1 = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!fullName || !email || !password || !phone) {
      setErrorMsg("Mohon lengkapi seluruh formulir akun termasuk nomor telepon.");
      return;
    }
    if (!isPasswordValid) {
      setErrorMsg("Kata sandi minimal 6 karakter.");
      return;
    }
    if (password !== confirmPassword) {
      setErrorMsg("Konfirmasi kata sandi tidak cocok.");
      return;
    }

    // Pre-fill business phone if empty
    if (!businessPhone) {
      setBusinessPhone(phone);
    }

    setStep(2);
  };

  const handleNextStep2 = () => {
    setErrorMsg(null);
    setStep(3);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!businessName) {
      setErrorMsg("Nama toko/usaha wajib diisi.");
      return;
    }

    if (!businessPhone) {
      setErrorMsg("Nomor telepon toko wajib diisi.");
      return;
    }

    if (!terms) {
      setErrorMsg("Anda harus menyetujui syarat & ketentuan yang berlaku.");
      return;
    }

    setLoading(true);

    try {
      const formData = new FormData();
      formData.set("name", fullName);
      formData.set("email", email);
      formData.set("phone", phone);
      formData.set("password", password);
      formData.set("businessName", businessName);
      formData.set("businessType", businessType);
      formData.set("businessAddress", businessAddress);
      formData.set("businessPhone", businessPhone);

      const res = await registerAction(formData);
      if (res?.error) {
        setErrorMsg(res.error);
        setLoading(false);
        return;
      }

      setSuccessMsg("Pendaftaran berhasil! Menyiapkan masa trial 7 hari untuk workspace Anda...");
      setTimeout(() => {
        router.push("/dashboard");
        router.refresh();
      }, 700);
    } catch {
      setErrorMsg("Terjadi gangguan koneksi. Silakan coba kembali.");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center p-3 sm:p-6 lg:p-8 bg-slate-50 text-slate-900">
      {/* Main Card Frame matching Login Page */}
      <div className="relative w-full max-w-5xl bg-white rounded-[32px] sm:rounded-[38px] shadow-[0_20px_60px_-15px_rgba(15,23,42,0.12)] border border-slate-200/90 overflow-hidden flex flex-col md:flex-row p-3 sm:p-4 gap-4 md:min-h-[640px]">
        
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
              Daftar sekarang dan nikmati masa percobaan (Trial) gratis 7 hari tanpa biaya komitmen dengan akses penuh kasir POS, stok inventaris, dan pembukuan.
            </p>
          </div>

          {/* Bottom 3 Steps Progression Cards (Dynamic Step Indicator) */}
          <div className="relative z-10 grid grid-cols-3 gap-2 sm:gap-2.5 mt-auto">
            {/* Step 1: User Account */}
            <div
              className={`rounded-2xl p-3 sm:p-3.5 flex flex-col justify-between h-24 sm:h-28 transition-all ${
                step === 1
                  ? "bg-white shadow-lg text-slate-800"
                  : "bg-white/10 backdrop-blur-md border border-white/15 text-white"
              }`}
            >
              <div
                className={`w-5 h-5 sm:w-6 sm:h-6 rounded-full text-[10px] sm:text-[11px] font-black flex items-center justify-center ${
                  step === 1
                    ? "bg-[#1b58db] text-white shadow-xs"
                    : "bg-white/20 text-white"
                }`}
              >
                {step > 1 ? <Check className="w-3.5 h-3.5 stroke-[3]" /> : "1"}
              </div>
              <div>
                <div
                  className={`text-[11px] sm:text-xs leading-snug ${
                    step === 1 ? "font-extrabold text-slate-900" : "font-medium text-blue-100"
                  }`}
                >
                  Akun Pemilik
                </div>
              </div>
            </div>

            {/* Step 2: Category */}
            <div
              className={`rounded-2xl p-3 sm:p-3.5 flex flex-col justify-between h-24 sm:h-28 transition-all ${
                step === 2
                  ? "bg-white shadow-lg text-slate-800"
                  : "bg-white/10 backdrop-blur-md border border-white/15 text-white"
              }`}
            >
              <div
                className={`w-5 h-5 sm:w-6 sm:h-6 rounded-full text-[10px] sm:text-[11px] font-black flex items-center justify-center ${
                  step === 2
                    ? "bg-[#1b58db] text-white shadow-xs"
                    : "bg-white/20 text-white"
                }`}
              >
                {step > 2 ? <Check className="w-3.5 h-3.5 stroke-[3]" /> : "2"}
              </div>
              <div>
                <div
                  className={`text-[11px] sm:text-xs leading-snug ${
                    step === 2 ? "font-extrabold text-slate-900" : "font-medium text-blue-100"
                  }`}
                >
                  Pilih Kategori
                </div>
              </div>
            </div>

            {/* Step 3: Business Profile */}
            <div
              className={`rounded-2xl p-3 sm:p-3.5 flex flex-col justify-between h-24 sm:h-28 transition-all ${
                step === 3
                  ? "bg-white shadow-lg text-slate-800"
                  : "bg-white/10 backdrop-blur-md border border-white/15 text-white"
              }`}
            >
              <div
                className={`w-5 h-5 sm:w-6 sm:h-6 rounded-full text-[10px] sm:text-[11px] font-black flex items-center justify-center ${
                  step === 3
                    ? "bg-[#1b58db] text-white shadow-xs"
                    : "bg-white/20 text-white"
                }`}
              >
                3
              </div>
              <div>
                <div
                  className={`text-[11px] sm:text-xs leading-snug ${
                    step === 3 ? "font-extrabold text-slate-900" : "font-medium text-blue-100"
                  }`}
                >
                  Profil Usaha
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT PANEL: Clean White Form Wizard Area */}
        <div className="flex-1 p-6 sm:p-10 md:p-12 flex flex-col justify-between bg-white overflow-hidden">
          <div className="w-full max-w-sm mx-auto my-auto">
            {/* Header Titles */}
            <div className="text-center mb-6">
              <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                {step === 1 && "Daftar Akun Baru"}
                {step === 2 && "Pilih Kategori Usaha"}
                {step === 3 && "Identitas Bisnis"}
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 mt-1">
                {step === 1 && "Langkah 1 dari 3: Formulir Akun Pemilik"}
                {step === 2 && "Langkah 2 dari 3: Sesuaikan Kebutuhan Operasional"}
                {step === 3 && "Langkah 3 dari 3: Data Usaha & Mulai Trial 7 Hari"}
              </p>
            </div>

            {/* Feedback Notifications */}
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

            {/* Multi-Step Animated Form */}
            <AnimatePresence mode="wait">
              {/* STEP 1: USER ACCOUNT */}
              {step === 1 && (
                <motion.form
                  key="step-1"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.2 }}
                  onSubmit={handleNextStep1}
                  className="space-y-3.5"
                >
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Nama Lengkap Pemilik
                    </label>
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Nama lengkap Anda"
                      className="w-full px-4 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs sm:text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:bg-white focus:border-[#1b58db] focus:ring-3 focus:ring-[#1b58db]/15 transition-all"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Email Bisnis
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="nama@bisnisanda.com"
                      className="w-full px-4 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs sm:text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:bg-white focus:border-[#1b58db] focus:ring-3 focus:ring-[#1b58db]/15 transition-all"
                    />
                  </div>

                  {/* MANDATORY PHONE NUMBER */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Nomor Telepon / WhatsApp <span className="text-rose-500 font-extrabold">*</span>
                    </label>
                    <div className="relative">
                      <input
                        type="tel"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="Contoh: 081234567890"
                        className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs sm:text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:bg-white focus:border-[#1b58db] focus:ring-3 focus:ring-[#1b58db]/15 transition-all"
                      />
                      <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="text-xs font-bold text-slate-700">
                        Kata Sandi
                      </label>
                      <span className="text-[10px] text-slate-400">Min. 6 karakter</span>
                    </div>
                    <div className="relative">
                      <input
                        type={showPassword ? "text" : "password"}
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Buat kata sandi..."
                        className="w-full pl-4 pr-11 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs sm:text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:bg-white focus:border-[#1b58db] focus:ring-3 focus:ring-[#1b58db]/15 transition-all"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute inset-y-0 right-0 pr-4 flex items-center text-slate-400 hover:text-slate-600 focus:outline-none cursor-pointer"
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Konfirmasi Kata Sandi
                    </label>
                    <input
                      type={showPassword ? "text" : "password"}
                      required
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Ketik ulang kata sandi..."
                      className={`w-full px-4 py-2.5 rounded-2xl bg-slate-50 border text-xs sm:text-sm focus:outline-none transition-all ${
                        confirmPassword.length > 0
                          ? isConfirmMatch
                            ? "border-emerald-500 focus:ring-3 focus:ring-emerald-500/15"
                            : "border-rose-400 focus:ring-3 focus:ring-rose-400/15"
                          : "border-slate-200 focus:bg-white focus:border-[#1b58db] focus:ring-3 focus:ring-[#1b58db]/15"
                      }`}
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3.5 px-6 rounded-2xl bg-[#1b58db] hover:bg-[#1546b3] text-white font-extrabold text-xs sm:text-sm shadow-md shadow-[#1b58db]/25 transition-all flex items-center justify-center gap-2 mt-3 cursor-pointer"
                  >
                    <span>Lanjut ke Kategori Usaha</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>

                  <div className="mt-4 text-center text-xs text-slate-500">
                    Sudah punya akun?{" "}
                    <Link href="/login" className="font-bold text-[#1b58db] hover:underline">
                      Masuk
                    </Link>
                  </div>
                </motion.form>
              )}

              {/* STEP 2: CATEGORY SELECTION (TOKO vs RETAIL) */}
              {step === 2 && (
                <motion.div
                  key="step-2"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.2 }}
                  className="space-y-4"
                >
                  <div className="space-y-3">
                    {/* Option 1: Toko */}
                    <div
                      onClick={() => setBusinessType("STORE")}
                      className={`p-4 rounded-2xl border cursor-pointer transition-all relative flex items-start gap-3.5 ${
                        businessType === "STORE"
                          ? "bg-sky-50/80 border-[#1b58db] shadow-sm shadow-[#1b58db]/15 ring-2 ring-[#1b58db]/20"
                          : "bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50/60"
                      }`}
                    >
                      <div
                        className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                          businessType === "STORE"
                            ? "bg-[#1b58db] text-white"
                            : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        <Store className="w-5 h-5" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between">
                          <h3 className="font-extrabold text-sm text-slate-900">1. Toko (UMKM)</h3>
                          {businessType === "STORE" && (
                            <span className="w-5 h-5 rounded-full bg-[#1b58db] text-white flex items-center justify-center text-xs">
                              <Check className="w-3.5 h-3.5 stroke-[3]" />
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                          Cocok untuk warung kelontong, sembako, minimarket lokal, dan toko kelontong. Transaksi kasir kilat, stok sederhana, dan catatan kasbon.
                        </p>
                      </div>
                    </div>

                    {/* Option 2: Retail */}
                    <div
                      onClick={() => setBusinessType("RETAIL")}
                      className={`p-4 rounded-2xl border cursor-pointer transition-all relative flex items-start gap-3.5 ${
                        businessType === "RETAIL"
                          ? "bg-sky-50/80 border-[#1b58db] shadow-sm shadow-[#1b58db]/15 ring-2 ring-[#1b58db]/20"
                          : "bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50/60"
                      }`}
                    >
                      <div
                        className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                          businessType === "RETAIL"
                            ? "bg-[#1b58db] text-white"
                            : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        <Building2 className="w-5 h-5" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between">
                          <h3 className="font-extrabold text-sm text-slate-900">2. Retail Modern</h3>
                          {businessType === "RETAIL" && (
                            <span className="w-5 h-5 rounded-full bg-[#1b58db] text-white flex items-center justify-center text-xs">
                              <Check className="w-3.5 h-3.5 stroke-[3]" />
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                          Cocok untuk ritel modern, multi-cabang, multi-gudang, transfer stok antar gudang, PO pemasok, dan shift kasir ketat.
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="flex gap-2.5 pt-2">
                    <button
                      type="button"
                      onClick={() => setStep(1)}
                      className="px-5 py-3 rounded-2xl border border-slate-200 text-slate-700 hover:bg-slate-100 font-bold text-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <ArrowLeft className="w-4 h-4" /> Kembali
                    </button>
                    <button
                      type="button"
                      onClick={handleNextStep2}
                      className="flex-1 py-3 px-6 rounded-2xl bg-[#1b58db] hover:bg-[#1546b3] text-white font-extrabold text-xs sm:text-sm shadow-md shadow-[#1b58db]/25 transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <span>Lanjut ke Info Usaha</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </motion.div>
              )}

              {/* STEP 3: BUSINESS PROFILE */}
              {step === 3 && (
                <motion.form
                  key="step-3"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.2 }}
                  onSubmit={handleSubmit}
                  className="space-y-3.5"
                >
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Nama Toko / Usaha <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={businessName}
                      onChange={(e) => setBusinessName(e.target.value)}
                      placeholder={
                        businessType === "STORE"
                          ? "Contoh: Toko Berkah Sejahtera"
                          : "Contoh: RetailFlow Mega Market"
                      }
                      className="w-full px-4 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs sm:text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:bg-white focus:border-[#1b58db] focus:ring-3 focus:ring-[#1b58db]/15 transition-all"
                    />
                  </div>

                  {/* MANDATORY STORE PHONE NUMBER */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Nomor Telepon Toko <span className="text-rose-500 font-extrabold">*</span>
                    </label>
                    <div className="relative">
                      <input
                        type="tel"
                        required
                        value={businessPhone}
                        onChange={(e) => setBusinessPhone(e.target.value)}
                        placeholder="Nomor kontak operasional gerai"
                        className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs sm:text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:bg-white focus:border-[#1b58db] focus:ring-3 focus:ring-[#1b58db]/15 transition-all"
                      />
                      <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Alamat Gerai / Kantor
                    </label>
                    <input
                      type="text"
                      value={businessAddress}
                      onChange={(e) => setBusinessAddress(e.target.value)}
                      placeholder="Jalan, No., Kelurahan, Kota"
                      className="w-full px-4 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs sm:text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:bg-white focus:border-[#1b58db] focus:ring-3 focus:ring-[#1b58db]/15 transition-all"
                    />
                  </div>

                  {/* Terms Checkbox */}
                  <div className="pt-1">
                    <label className="flex items-start gap-2 cursor-pointer select-none text-xs text-slate-600">
                      <input
                        type="checkbox"
                        checked={terms}
                        onChange={(e) => setTerms(e.target.checked)}
                        className="w-4 h-4 mt-0.5 rounded text-[#1b58db] focus:ring-[#1b58db] border-slate-300 cursor-pointer"
                      />
                      <span className="leading-snug">
                        Saya menyetujui syarat & ketentuan operasional platform Toko&Retail (Masa Trial 7 Hari Otomatis).
                      </span>
                    </label>
                  </div>

                  <div className="flex gap-2.5 pt-2">
                    <button
                      type="button"
                      onClick={() => setStep(2)}
                      className="px-5 py-3 rounded-2xl border border-slate-200 text-slate-700 hover:bg-slate-100 font-bold text-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <ArrowLeft className="w-4 h-4" /> Kembali
                    </button>
                    <button
                      type="submit"
                      disabled={loading || !terms}
                      className="flex-1 py-3 px-6 rounded-2xl bg-[#1b58db] hover:bg-[#1546b3] text-white font-extrabold text-xs sm:text-sm shadow-md shadow-[#1b58db]/25 transition-all flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
                    >
                      {loading ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span>Menyiapkan Workspace...</span>
                        </>
                      ) : (
                        <span>Selesaikan Pendaftaran</span>
                      )}
                    </button>
                  </div>
                </motion.form>
              )}
            </AnimatePresence>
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
