"use client";

import { useState } from "react";
import { formatCurrency, formatDate } from "@/src/lib/utils";
import { recordStockInAction } from "@/src/actions/inventory";
import {
  PackagePlus,
  Plus,
  Search,
  Package,
  Truck,
  Calendar,
  X,
  Loader2,
  CheckCircle,
  AlertCircle,
  TrendingUp,
  Receipt,
  ArrowDownLeft,
} from "lucide-react";

export interface StockInHistoryItem {
  id: string;
  productName: string;
  sku: string;
  quantity: number;
  notes: string | null;
  createdAt: string;
}

export interface StockProductOption {
  id: string;
  name: string;
  sku: string;
  currentStock: number;
  buyPrice: number;
  unit: string;
}

export interface SupplierOption {
  id: string;
  name: string;
  phone: string | null;
}

export default function StockInView({
  currency,
  businessType,
  products,
  suppliers,
  history,
}: {
  currency: string;
  businessType: "STORE" | "RETAIL";
  products: StockProductOption[];
  suppliers: SupplierOption[];
  history: StockInHistoryItem[];
}) {
  const [search, setSearch] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedProductId, setSelectedProductId] = useState("");
  const [quantity, setQuantity] = useState<number>(1);
  const [buyPrice, setBuyPrice] = useState<string>("");
  const [supplierId, setSupplierId] = useState<string>("");
  const [notes, setNotes] = useState("");

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Selected product details
  const selectedProduct = products.find((p) => p.id === selectedProductId);

  const handleProductChange = (prodId: string) => {
    setSelectedProductId(prodId);
    const prod = products.find((p) => p.id === prodId);
    if (prod) {
      setBuyPrice(prod.buyPrice.toString());
    }
  };

  const openModal = () => {
    setSelectedProductId(products[0]?.id || "");
    setQuantity(1);
    setBuyPrice(products[0]?.buyPrice.toString() || "0");
    setSupplierId("");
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
    formData.set("buyPrice", buyPrice);
    formData.set("supplierId", supplierId);
    formData.set("notes", notes);

    const res = await recordStockInAction(formData);
    setLoading(false);

    if (res.success) {
      setSuccessMsg(`Stok masuk berhasil dicatat (+${quantity} unit)!`);
      setIsModalOpen(false);
      setTimeout(() => setSuccessMsg(null), 4000);
    } else {
      setErrorMsg(res.error || "Gagal mencatat stok masuk.");
    }
  };

  const filteredHistory = history.filter(
    (h) =>
      h.productName.toLowerCase().includes(search.toLowerCase().trim()) ||
      h.sku.toLowerCase().includes(search.toLowerCase().trim()) ||
      (h.notes && h.notes.toLowerCase().includes(search.toLowerCase().trim()))
  );

  const totalUnits = history.reduce((sum, h) => sum + h.quantity, 0);

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2.5">
            <PackagePlus className="w-6 h-6 text-emerald-600" /> Stok Masuk (Restok Barang)
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Catat barang masuk dari supplier atau belanja kulakan untuk menambah persediaan toko secara instan.
          </p>
        </div>

        <button
          onClick={openModal}
          className="px-4 py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs shadow-md shadow-emerald-600/25 transition-all flex items-center gap-2 cursor-pointer w-fit"
        >
          <Plus className="w-4 h-4 stroke-[3]" /> Catat Barang Masuk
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
            <span>Total Unit Masuk</span>
            <ArrowDownLeft className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-black text-slate-900">{totalUnits} Unit</div>
          <div className="text-[11px] text-slate-400 mt-1">Akumulasi stok masuk tercatat</div>
        </div>

        <div className="p-5 rounded-3xl bg-white border border-slate-200/90 shadow-2xs">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500 mb-1">
            <span>Jumlah Transaksi Restok</span>
            <Receipt className="w-4 h-4 text-[#00a4f4]" />
          </div>
          <div className="text-2xl font-black text-[#00a4f4]">{history.length} Catatan</div>
          <div className="text-[11px] text-slate-400 mt-1">Riwayat penerimaan barang</div>
        </div>

        <div className="p-5 rounded-3xl bg-white border border-slate-200/90 shadow-2xs">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500 mb-1">
            <span>Total Pemasok Aktif</span>
            <Truck className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-2xl font-black text-amber-600">{suppliers.length} Supplier</div>
          <div className="text-[11px] text-slate-400 mt-1">Distributor barang terhubung</div>
        </div>
      </div>

      {/* History Table */}
      <div className="rounded-3xl bg-white border border-slate-200/90 shadow-2xs overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative w-full max-w-sm">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari produk atau catatan restok..."
              className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-full text-xs text-slate-800 focus:outline-none focus:bg-white focus:border-emerald-500"
            />
          </div>
          <div className="text-xs text-slate-500 font-medium">
            Menampilkan <strong>{filteredHistory.length}</strong> riwayat restok
          </div>
        </div>

        {filteredHistory.length === 0 ? (
          <div className="py-16 text-center text-slate-400 space-y-2">
            <PackagePlus className="w-10 h-10 text-slate-300 mx-auto" />
            <p className="text-xs font-bold text-slate-600">Belum ada riwayat stok masuk</p>
            <p className="text-[11px] text-slate-400">
              Klik &quot;Catat Barang Masuk&quot; saat menerima barang baru dari pemasok.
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
                  <th className="py-3 px-3 text-center">Jumlah Masuk</th>
                  <th className="py-3 px-4">Keterangan / Supplier</th>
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
                      <span className="px-2.5 py-1 rounded-full text-xs font-black bg-emerald-50 text-emerald-700 border border-emerald-200 inline-block">
                        +{item.quantity}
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

      {/* Modal Catat Stok Masuk */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/30 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-3xl w-full max-w-md p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="font-black text-base text-slate-900 flex items-center gap-2">
                  <PackagePlus className="w-5 h-5 text-emerald-600" /> Catat Barang Masuk (Restok)
                </h3>
                <p className="text-[11px] text-slate-500">
                  Stok barang akan langsung bertambah ke sistem toko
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
                  onChange={(e) => handleProductChange(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:bg-white focus:border-emerald-500"
                >
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} ({p.sku}) — Stok saat ini: {p.currentStock} {p.unit}
                    </option>
                  ))}
                </select>
              </div>

              {selectedProduct && (
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 text-[11px] flex justify-between items-center text-slate-600">
                  <span>Stok Sekarang: <strong>{selectedProduct.currentStock} {selectedProduct.unit}</strong></span>
                  <span>Stok Setelah Restok: <strong className="text-emerald-600">{(selectedProduct.currentStock || 0) + (Number(quantity) || 0)} {selectedProduct.unit}</strong></span>
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Jumlah Masuk (Qty) <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={quantity}
                    onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 font-bold focus:outline-none focus:bg-white focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Harga Beli Satuan (Rp)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={buyPrice}
                    onChange={(e) => setBuyPrice(e.target.value)}
                    placeholder="Harga beli modal"
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:bg-white focus:border-emerald-500"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Supplier / Pemasok (Opsional)
                </label>
                <select
                  value={supplierId}
                  onChange={(e) => setSupplierId(e.target.value)}
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:bg-white focus:border-emerald-500"
                >
                  <option value="">-- Tanpa Supplier (Beli Sendiri / Kulakan Pasar) --</option>
                  {suppliers.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} {s.phone ? `(${s.phone})` : ""}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Catatan Tambahan (Opsional)
                </label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Contoh: No faktur nota, nama sales agen, dsb."
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:bg-white focus:border-emerald-500"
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
                  className="flex-1 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold shadow-md shadow-emerald-600/25 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                >
                  {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Simpan Stok Masuk"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
