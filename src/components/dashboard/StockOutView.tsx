"use client";

import { useState } from "react";
import { formatDate } from "@/src/lib/utils";
import { recordStockOutAction } from "@/src/actions/inventory";
import {
  PackageMinus,
  Plus,
  Search,
  Package,
  Calendar,
  X,
  Loader2,
  CheckCircle,
  AlertCircle,
  AlertTriangle,
  ArrowUpRight,
  Sparkles,
} from "lucide-react";

export interface StockOutHistoryItem {
  id: string;
  productName: string;
  sku: string;
  quantity: number;
  notes: string | null;
  createdAt: string;
}

export interface StockOutProductOption {
  id: string;
  name: string;
  sku: string;
  currentStock: number;
  unit: string;
}

const ALASAN_OPTIONS = [
  { value: "Rusak", label: "Barang Rusak (Pecah / Bocor / Cacat)", color: "text-rose-700 bg-rose-50 border-rose-200" },
  { value: "Kadaluarsa", label: "Kadaluarsa (Expired)", color: "text-amber-700 bg-amber-50 border-amber-200" },
  { value: "Dipakai", label: "Dipakai Pribadi / Konsumsi Toko (Prive)", color: "text-sky-700 bg-sky-50 border-sky-200" },
  { value: "Hilang", label: "Hilang / Selisih Fisik", color: "text-slate-700 bg-slate-100 border-slate-200" },
  { value: "Retur", label: "Retur ke Supplier / Pemasok", color: "text-purple-700 bg-purple-50 border-purple-200" },
  { value: "Penyesuaian", label: "Penyesuaian Stok (Stock Opname)", color: "text-indigo-700 bg-indigo-50 border-indigo-200" },
];

export default function StockOutView({
  businessType,
  products,
  history,
}: {
  businessType: "STORE" | "RETAIL";
  products: StockOutProductOption[];
  history: StockOutHistoryItem[];
}) {
  const [search, setSearch] = useState("");
  const [filterReason, setFilterReason] = useState("ALL");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedProductId, setSelectedProductId] = useState("");
  const [quantity, setQuantity] = useState<number>(1);
  const [reason, setReason] = useState("Rusak");
  const [notes, setNotes] = useState("");

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const selectedProduct = products.find((p) => p.id === selectedProductId);

  const openModal = () => {
    setSelectedProductId(products[0]?.id || "");
    setQuantity(1);
    setReason("Rusak");
    setNotes("");
    setErrorMsg(null);
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg(null);

    const formData = new FormData();
    formData.set("productId", selectedProductId);
    formData.set("quantity", quantity.toString());
    formData.set("reason", reason);
    formData.set("notes", notes);

    const res = await recordStockOutAction(formData);
    setLoading(false);

    if (res.success) {
      setSuccessMsg(`Barang keluar (${reason}: -${quantity} unit) berhasil dicatat.`);
      setIsModalOpen(false);
      setTimeout(() => setSuccessMsg(null), 4000);
    } else {
      setErrorMsg(res.error || "Gagal mencatat barang keluar.");
    }
  };

  const filteredHistory = history.filter((h) => {
    const matchSearch =
      h.productName.toLowerCase().includes(search.toLowerCase().trim()) ||
      h.sku.toLowerCase().includes(search.toLowerCase().trim()) ||
      (h.notes && h.notes.toLowerCase().includes(search.toLowerCase().trim()));

    const matchReason =
      filterReason === "ALL" || (h.notes && h.notes.includes(`[Barang Keluar: ${filterReason}]`));

    return matchSearch && matchReason;
  });

  const totalUnitsOut = history.reduce((sum, h) => sum + Math.abs(h.quantity), 0);
  const damageUnits = history
    .filter((h) => h.notes && (h.notes.includes("Rusak") || h.notes.includes("Kadaluarsa")))
    .reduce((sum, h) => sum + Math.abs(h.quantity), 0);

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2.5">
            <PackageMinus className="w-6 h-6 text-rose-600" /> Barang Keluar (Rusak / Kadaluarsa / Prive)
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Catat barang keluar non-penjualan agar selisih stok fisik dan laporan keuangan toko tetap akurat.
          </p>
        </div>

        <button
          onClick={openModal}
          className="px-4 py-2.5 rounded-2xl bg-rose-600 hover:bg-rose-700 text-white font-extrabold text-xs shadow-md shadow-rose-600/25 transition-all flex items-center gap-2 cursor-pointer w-fit"
        >
          <Plus className="w-4 h-4 stroke-[3]" /> Catat Barang Keluar
        </button>
      </div>

      {/* Notifications */}
      {successMsg && (
        <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center gap-2">
          <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}
      {errorMsg && (
        <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-bold flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-5 rounded-3xl bg-white border border-slate-200/90 shadow-2xs">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500 mb-1">
            <span>Total Unit Dikeluarkan</span>
            <ArrowUpRight className="w-4 h-4 text-rose-600" />
          </div>
          <div className="text-2xl font-black text-rose-600">{totalUnitsOut} Unit</div>
          <div className="text-[11px] text-slate-400 mt-1">Seluruh jenis pengurangan stok</div>
        </div>

        <div className="p-5 rounded-3xl bg-white border border-slate-200/90 shadow-2xs">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500 mb-1">
            <span>Barang Rusak & Kadaluarsa</span>
            <AlertTriangle className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-2xl font-black text-amber-600">{damageUnits} Unit</div>
          <div className="text-[11px] text-slate-400 mt-1">Susut stok / barang terbuang</div>
        </div>

        <div className="p-5 rounded-3xl bg-white border border-slate-200/90 shadow-2xs">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500 mb-1">
            <span>Total Dokumen Tercatat</span>
            <PackageMinus className="w-4 h-4 text-slate-400" />
          </div>
          <div className="text-2xl font-black text-slate-800">{history.length} Berkas</div>
          <div className="text-[11px] text-slate-400 mt-1">Log inventori non-penjualan</div>
        </div>
      </div>

      {/* Table Section */}
      <div className="rounded-3xl bg-white border border-slate-200/90 shadow-2xs overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 w-full md:w-auto">
            <div className="relative w-full sm:w-64">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari produk atau alasan..."
                className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-full text-xs text-slate-800 focus:outline-none focus:bg-white focus:border-rose-500"
              />
            </div>

            {/* Filter Reason */}
            <select
              value={filterReason}
              onChange={(e) => setFilterReason(e.target.value)}
              className="px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-full text-xs text-slate-700 font-semibold focus:outline-none focus:bg-white"
            >
              <option value="ALL">Semua Alasan</option>
              {ALASAN_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.value}
                </option>
              ))}
            </select>
          </div>

          <div className="text-xs text-slate-500 font-medium">
            Menampilkan <strong>{filteredHistory.length}</strong> catatan barang keluar
          </div>
        </div>

        {filteredHistory.length === 0 ? (
          <div className="py-16 text-center text-slate-400 space-y-2">
            <PackageMinus className="w-10 h-10 text-slate-300 mx-auto" />
            <p className="text-xs font-bold text-slate-600">Tidak ada data barang keluar yang cocok</p>
            <p className="text-[11px] text-slate-400">
              Gunakan formulir ini jika terdapat barang rusak, basi/expired, atau dipakai untuk konsumsi toko.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/75 text-slate-500 font-bold uppercase tracking-wider text-[10px]">
                  <th className="py-3 px-4">Waktu & Tanggal</th>
                  <th className="py-3 px-4">Nama Produk</th>
                  <th className="py-3 px-3">Kode SKU</th>
                  <th className="py-3 px-3 text-center">Jumlah Keluar</th>
                  <th className="py-3 px-4">Alasan & Catatan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredHistory.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/60 transition-colors">
                    <td className="py-3.5 px-4 font-semibold text-slate-700 whitespace-nowrap">
                      <div className="flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-slate-400" />
                        <span>{formatDate(item.createdAt)}</span>
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-extrabold text-slate-900">{item.productName}</div>
                    </td>
                    <td className="py-3.5 px-3 font-mono text-[11px] text-slate-500">
                      {item.sku}
                    </td>
                    <td className="py-3.5 px-3 text-center">
                      <span className="px-2.5 py-1 rounded-full text-xs font-black bg-rose-50 text-rose-700 border border-rose-200 inline-block">
                        {item.quantity}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-slate-600 text-[11px]">
                      {item.notes || "-"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal Catat Stok Keluar */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/30 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-3xl w-full max-w-md p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="font-black text-base text-slate-900 flex items-center gap-2">
                  <PackageMinus className="w-5 h-5 text-rose-600" /> Catat Barang Keluar / Rusak
                </h3>
                <p className="text-[11px] text-slate-500">
                  Stok barang akan otomatis berkurang dari persediaan toko
                </p>
              </div>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Pilih Produk <span className="text-rose-500">*</span>
                </label>
                <select
                  required
                  value={selectedProductId}
                  onChange={(e) => setSelectedProductId(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:bg-white focus:border-rose-500"
                >
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} ({p.sku}) — Stok tersedia: {p.currentStock} {p.unit}
                    </option>
                  ))}
                </select>
              </div>

              {selectedProduct && (
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 text-[11px] flex justify-between items-center text-slate-600">
                  <span>Stok Saat Ini: <strong>{selectedProduct.currentStock} {selectedProduct.unit}</strong></span>
                  <span>Sisa Setelah Dikeluarkan: <strong className="text-rose-600">{Math.max(0, (selectedProduct.currentStock || 0) - (Number(quantity) || 0))} {selectedProduct.unit}</strong></span>
                </div>
              )}

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Alasan Pengurangan Stok <span className="text-rose-500">*</span>
                </label>
                <select
                  required
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 font-semibold focus:outline-none focus:bg-white focus:border-rose-500"
                >
                  {ALASAN_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Jumlah Barang Keluar (Qty) <span className="text-rose-500">*</span>
                </label>
                <input
                  type="number"
                  min="1"
                  max={selectedProduct ? selectedProduct.currentStock : 9999}
                  required
                  value={quantity}
                  onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 font-bold focus:outline-none focus:bg-white focus:border-rose-500"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Keterangan Tambahan (Opsional)
                </label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Contoh: Kemasan sobek saat display, susu basi, dipakai karyawan, dsb."
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:bg-white focus:border-rose-500"
                />
              </div>

              <div className="flex gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 font-bold hover:bg-slate-50 transition-colors"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-extrabold shadow-md shadow-rose-600/25 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                >
                  {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Kurangi Stok Sekarang"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
