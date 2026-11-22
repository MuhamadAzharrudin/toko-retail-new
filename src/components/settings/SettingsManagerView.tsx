"use client";

import { useState } from "react";
import { updateSettingsAction } from "@/src/actions/settings";
import { Settings, Receipt, Bell, ShieldCheck, Check, AlertCircle, Loader2 } from "lucide-react";

interface SettingsManagerViewProps {
  business: {
    id: string;
    name: string;
    businessType: string;
    currency: string;
    timezone: string;
    settings: {
      receiptHeader: string | null;
      receiptFooter: string | null;
      receiptPaperSize: string | null;
      lowStockThreshold: number;
      enableTax: boolean;
      taxRate: number;
    } | null;
  };
}

export default function SettingsManagerView({ business }: SettingsManagerViewProps) {
  const settings = business.settings;
  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [enableTax, setEnableTax] = useState(settings?.enableTax ?? false);
  const [receiptPaperSize, setReceiptPaperSize] = useState(settings?.receiptPaperSize || "58mm");
  const [receiptHeader, setReceiptHeader] = useState(settings?.receiptHeader || "");
  const [receiptFooter, setReceiptFooter] = useState(
    settings?.receiptFooter || "Terima kasih telah berbelanja!\nBarang yang sudah dibeli tidak dapat ditukar."
  );

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setSuccessMsg(false);
    setErrorMsg(null);

    const formData = new FormData(e.currentTarget);
    formData.set("enableTax", enableTax ? "true" : "false");
    formData.set("receiptPaperSize", receiptPaperSize);

    const res = await updateSettingsAction(formData);
    setLoading(false);

    if (res.success) {
      setSuccessMsg(true);
      setTimeout(() => setSuccessMsg(false), 4000);
    } else {
      setErrorMsg(res.error || "Gagal menyimpan pengaturan.");
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div>
        <h1 className="text-xl font-black text-slate-900 tracking-tight">Pengaturan Bisnis</h1>
        <p className="text-xs text-slate-500">
          Konfigurasi umum toko, format struk kasir, pajak penjualan, dan threshold inventori.
        </p>
      </div>

      {successMsg && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center gap-2 shadow-2xs">
          <Check className="w-4 h-4 text-emerald-600" /> Pengaturan berhasil disimpan dan langsung diterapkan ke kasir POS!
        </div>
      )}

      {errorMsg && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-bold flex items-center gap-2 shadow-2xs">
          <AlertCircle className="w-4 h-4 text-rose-600" /> {errorMsg}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Profil Bisnis */}
        <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-2xs space-y-4">
          <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2 border-b border-slate-100 pb-3">
            <Settings className="w-4 h-4 text-[#00a4f4]" /> Profil Toko & Identitas
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block text-slate-600 font-bold mb-1">
                Nama Toko / Bisnis <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                name="name"
                defaultValue={business.name}
                required
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 font-bold focus:outline-none focus:border-[#00a4f4]"
              />
            </div>

            <div>
              <label className="block text-slate-600 font-bold mb-1">Tipe Mode Operasional</label>
              <div className="p-2.5 rounded-xl bg-slate-100 border border-slate-200 text-slate-700 font-bold">
                {business.businessType === "STORE" ? "Mode Toko (UMKM / Warung)" : "Mode Retail (Modern Chain)"}
              </div>
            </div>

            <div>
              <label className="block text-slate-600 font-bold mb-1">Mata Uang Default</label>
              <div className="p-2.5 rounded-xl bg-slate-100 border border-slate-200 text-slate-700 font-bold">
                {business.currency} (Indonesian Rupiah)
              </div>
            </div>

            <div>
              <label className="block text-slate-600 font-bold mb-1">Zona Waktu</label>
              <div className="p-2.5 rounded-xl bg-slate-100 border border-slate-200 text-slate-700 font-bold">
                {business.timezone}
              </div>
            </div>
          </div>
        </div>

        {/* Struk Kasir & Ukuran Kertas (58mm vs 80mm) */}
        <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-2xs space-y-5">
          <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2 border-b border-slate-100 pb-3">
            <Receipt className="w-4 h-4 text-emerald-600" /> Format Struk Thermal & Ukuran Kertas
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
            <div className="space-y-4 text-xs">
              {/* Pilihan Ukuran Kertas */}
              <div>
                <label className="block text-slate-700 font-bold mb-2">
                  Ukuran Lebar Kertas Printer Kasir:
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setReceiptPaperSize("58mm")}
                    className={`p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                      receiptPaperSize === "58mm"
                        ? "bg-sky-50 border-[#00a4f4] ring-2 ring-[#00a4f4]/20 shadow-xs"
                        : "bg-slate-50 border-slate-200 hover:border-slate-300"
                    }`}
                  >
                    <div className="font-extrabold text-xs text-slate-900 flex items-center justify-between">
                      <span>58mm (Mini)</span>
                      {receiptPaperSize === "58mm" && (
                        <span className="w-4 h-4 rounded-full bg-[#00a4f4] text-white flex items-center justify-center text-[10px]">
                          ✓
                        </span>
                      )}
                    </div>
                    <p className="text-[10px] text-slate-500 mt-1 leading-snug">
                      Standar printer Bluetooth portable (cocok untuk Toko/Warung).
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setReceiptPaperSize("80mm")}
                    className={`p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                      receiptPaperSize === "80mm"
                        ? "bg-sky-50 border-[#00a4f4] ring-2 ring-[#00a4f4]/20 shadow-xs"
                        : "bg-slate-50 border-slate-200 hover:border-slate-300"
                    }`}
                  >
                    <div className="font-extrabold text-xs text-slate-900 flex items-center justify-between">
                      <span>80mm (Lebar)</span>
                      {receiptPaperSize === "80mm" && (
                        <span className="w-4 h-4 rounded-full bg-[#00a4f4] text-white flex items-center justify-center text-[10px]">
                          ✓
                        </span>
                      )}
                    </div>
                    <p className="text-[10px] text-slate-500 mt-1 leading-snug">
                      Standar printer desktop kasir modern & retail (struk lebar).
                    </p>
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-slate-600 font-bold mb-1">
                  Catatan Header Struk (Alamat / Nomor Telepon)
                </label>
                <textarea
                  name="receiptHeader"
                  value={receiptHeader}
                  onChange={(e) => setReceiptHeader(e.target.value)}
                  rows={2}
                  placeholder="Contoh: Jl. Sudirman No. 45, Jakarta | Telp: 0812-3456-7890"
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl p-3 text-slate-800 text-xs font-mono focus:outline-none focus:border-[#00a4f4]"
                />
              </div>

              <div>
                <label className="block text-slate-600 font-bold mb-1">
                  Catatan Footer Struk (Pesan Terima Kasih / Kebijakan Retur)
                </label>
                <textarea
                  name="receiptFooter"
                  value={receiptFooter}
                  onChange={(e) => setReceiptFooter(e.target.value)}
                  rows={2}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl p-3 text-slate-800 text-xs font-mono focus:outline-none focus:border-[#00a4f4]"
                />
              </div>
            </div>

            {/* Live Receipt Preview */}
            <div className="flex flex-col items-center">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">
                Live Preview Struk ({receiptPaperSize})
              </span>
              <div
                style={{ width: receiptPaperSize === "58mm" ? "220px" : "280px" }}
                className="bg-white border border-slate-300 rounded-xl p-4 shadow-md font-mono text-[10px] text-slate-800 space-y-2 select-none transition-all"
              >
                <div className="text-center border-b border-dashed border-slate-300 pb-2">
                  <div className="font-black text-xs uppercase">{business.name}</div>
                  <div className="text-[9px] text-slate-500 whitespace-pre-line mt-0.5">
                    {receiptHeader || "Alamat Toko & No. Telp"}
                  </div>
                </div>

                <div className="space-y-1 border-b border-dashed border-slate-300 pb-2 text-[9px]">
                  <div className="flex justify-between">
                    <span>Minyak Goreng 2L</span>
                    <span>Rp 34.000</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Beras Premium 5kg</span>
                    <span>Rp 68.000</span>
                  </div>
                </div>

                <div className="space-y-1 font-bold text-[9px] border-b border-dashed border-slate-300 pb-2">
                  <div className="flex justify-between">
                    <span>TOTAL:</span>
                    <span>Rp 102.000</span>
                  </div>
                  <div className="flex justify-between text-slate-500 font-normal">
                    <span>TUNAI:</span>
                    <span>Rp 150.000</span>
                  </div>
                  <div className="flex justify-between text-emerald-600 font-bold">
                    <span>KEMBALI:</span>
                    <span>Rp 48.000</span>
                  </div>
                </div>

                <div className="text-center text-[9px] text-slate-500 whitespace-pre-line pt-1 italic">
                  {receiptFooter || "Terima kasih atas kunjungan Anda!"}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Pajak dan Inventori */}
        <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-2xs space-y-4">
          <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2 border-b border-slate-100 pb-3">
            <Bell className="w-4 h-4 text-amber-600" /> Kebijakan Inventori & Pajak
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block text-slate-600 font-bold mb-1">
                Ambang Batas Peringatan Stok Menipis (Unit)
              </label>
              <input
                type="number"
                name="lowStockThreshold"
                defaultValue={settings?.lowStockThreshold ?? 5}
                min={1}
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 focus:outline-none focus:border-[#00a4f4]"
              />
              <p className="text-[10px] text-slate-400 mt-1">
                Sistem akan memicu tanda peringatan jika stok produk kurang dari atau sama dengan angka ini.
              </p>
            </div>

            <div className="space-y-2">
              <label className="block text-slate-600 font-bold mb-1">Pengenaan Pajak (PPN)</label>
              <div className="flex items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => setEnableTax(!enableTax)}
                  className={`w-12 h-6 rounded-full transition-colors relative p-0.5 ${
                    enableTax ? "bg-[#00a4f4]" : "bg-slate-300"
                  }`}
                >
                  <div
                    className={`w-5 h-5 rounded-full bg-white shadow-xs transition-transform ${
                      enableTax ? "translate-x-6" : "translate-x-0"
                    }`}
                  />
                </button>
                <span className="text-xs font-semibold text-slate-800">
                  {enableTax ? "Pajak Aktif" : "Pajak Nonaktif"}
                </span>
              </div>

              {enableTax && (
                <div className="pt-2">
                  <label className="block text-slate-600 font-bold mb-1">Tarif Pajak (%)</label>
                  <input
                    type="number"
                    step="0.1"
                    name="taxRate"
                    defaultValue={settings?.taxRate ?? 11}
                    className="w-32 bg-slate-50 border border-slate-300 rounded-xl px-3 py-1.5 text-xs text-slate-900 font-bold focus:outline-none focus:border-[#00a4f4]"
                  />
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Save Button */}
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-2.5 rounded-full bg-[#00a4f4] hover:bg-[#0095de] text-white font-bold text-xs shadow-md shadow-[#00a4f4]/25 transition-all flex items-center gap-2 disabled:opacity-50"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <ShieldCheck className="w-4 h-4" />}
            Simpan Perubahan Pengaturan
          </button>
        </div>
      </form>
    </div>
  );
}
