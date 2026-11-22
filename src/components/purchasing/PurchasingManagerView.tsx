"use client";

import { useState } from "react";
import { formatCurrency, formatDate } from "@/src/lib/utils";
import { createSupplierAction, createPurchaseOrderAction } from "@/src/actions/purchasing";
import {
  Truck,
  Plus,
  FilePlus,
  X,
  Loader2,
  AlertCircle,
  FileSpreadsheet,
} from "lucide-react";

interface SupplierItem {
  id: string;
  name: string;
  code: string;
  contactPerson: string | null;
  phone: string | null;
  address: string | null;
  poCount: number;
}

interface PurchaseOrderItem {
  id: string;
  poNumber: string;
  supplierName: string;
  warehouseName: string;
  status: string;
  totalAmount: number;
  createdByName: string;
  createdAt: string;
}

interface ProductOption {
  id: string;
  name: string;
  sku: string;
  buyPrice: number;
}

interface WarehouseOption {
  id: string;
  name: string;
  code: string;
}

interface PurchasingManagerViewProps {
  suppliers: SupplierItem[];
  purchaseOrders: PurchaseOrderItem[];
  products: ProductOption[];
  warehouses: WarehouseOption[];
  currency: string;
}

export default function PurchasingManagerView({
  suppliers,
  purchaseOrders,
  products,
  warehouses,
  currency,
}: PurchasingManagerViewProps) {
  const [isSupplierModalOpen, setIsSupplierModalOpen] = useState(false);
  const [isPoModalOpen, setIsPoModalOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // PO form helper states
  const [selectedProductId, setSelectedProductId] = useState(products[0]?.id || "");
  const [unitPrice, setUnitPrice] = useState(products[0]?.buyPrice || 0);
  const [qty, setQty] = useState(10);

  const handleProductChange = (prodId: string) => {
    setSelectedProductId(prodId);
    const prod = products.find((p) => p.id === prodId);
    if (prod) setUnitPrice(prod.buyPrice);
  };

  const handleCreateSupplier = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg(null);

    const formData = new FormData(e.currentTarget);
    const res = await createSupplierAction(formData);
    setLoading(false);

    if (res.success) {
      setIsSupplierModalOpen(false);
    } else {
      setErrorMsg(res.error || "Gagal menambahkan supplier.");
    }
  };

  const handleCreatePO = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg(null);

    const formData = new FormData(e.currentTarget);
    const res = await createPurchaseOrderAction(formData);
    setLoading(false);

    if (res.success) {
      setIsPoModalOpen(false);
    } else {
      setErrorMsg(res.error || "Gagal membuat Purchase Order.");
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-black text-slate-900 tracking-tight">
            Pembelian & Supplier (PO)
          </h1>
          <p className="text-xs text-slate-500">
            Kelola data mitra pemasok, Purchase Order (PO), dan pasokan stok gudang.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              setErrorMsg(null);
              setIsSupplierModalOpen(true);
            }}
            className="px-4 py-2 rounded-full border border-slate-300 hover:bg-slate-100 text-slate-700 text-xs font-bold transition-all flex items-center gap-1.5 shadow-2xs"
          >
            <Plus className="w-3.5 h-3.5" /> Tambah Supplier
          </button>
          <button
            onClick={() => {
              setErrorMsg(null);
              setIsPoModalOpen(true);
            }}
            className="px-4 py-2 rounded-full bg-[#00a4f4] hover:bg-[#0095de] text-white text-xs font-bold shadow-md shadow-[#00a4f4]/25 transition-all flex items-center gap-1.5"
          >
            <FilePlus className="w-3.5 h-3.5" /> Buat PO Baru
          </button>
        </div>
      </div>

      {/* Purchase Orders Table */}
      <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-2xs">
        <h2 className="text-sm font-bold text-slate-900 mb-3 flex items-center gap-2">
          <FileSpreadsheet className="w-4 h-4 text-[#00a4f4]" /> Riwayat Purchase Order (PO)
        </h2>
        {purchaseOrders.length === 0 ? (
          <div className="py-8 text-center text-xs text-slate-400">Belum ada Purchase Order.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider text-[10px]">
                  <th className="py-3 px-3">No. PO</th>
                  <th className="py-3 px-3">Supplier</th>
                  <th className="py-3 px-3">Gudang Penerima</th>
                  <th className="py-3 px-3">Status</th>
                  <th className="py-3 px-3">Dibuat Oleh</th>
                  <th className="py-3 px-3">Waktu</th>
                  <th className="py-3 px-3 text-right">Total Nilai</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {purchaseOrders.map((po) => (
                  <tr key={po.id} className="hover:bg-slate-50 transition-colors">
                    <td className="py-3 px-3 font-bold text-slate-900">{po.poNumber}</td>
                    <td className="py-3 px-3 text-slate-700">{po.supplierName}</td>
                    <td className="py-3 px-3 text-slate-700">{po.warehouseName}</td>
                    <td className="py-3 px-3">
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                        {po.status}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-slate-600">{po.createdByName}</td>
                    <td className="py-3 px-3 text-slate-500">{formatDate(po.createdAt)}</td>
                    <td className="py-3 px-3 text-right font-black text-slate-900">
                      {formatCurrency(po.totalAmount, currency)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Suppliers Table */}
      <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-2xs">
        <h2 className="text-sm font-bold text-slate-900 mb-3 flex items-center gap-2">
          <Truck className="w-4 h-4 text-[#00a4f4]" /> Daftar Mitra Supplier
        </h2>
        {suppliers.length === 0 ? (
          <div className="py-8 text-center text-xs text-slate-400">Belum ada supplier terdaftar.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider text-[10px]">
                  <th className="py-3 px-3">Kode / Nama Supplier</th>
                  <th className="py-3 px-3">Kontak Person</th>
                  <th className="py-3 px-3">Telepon</th>
                  <th className="py-3 px-3">Alamat</th>
                  <th className="py-3 px-3">Total Pesanan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {suppliers.map((s) => (
                  <tr key={s.id} className="hover:bg-slate-50 transition-colors">
                    <td className="py-3 px-3">
                      <div className="font-bold text-slate-900">{s.name}</div>
                      <div className="text-[11px] font-mono text-[#00a4f4] font-semibold">{s.code}</div>
                    </td>
                    <td className="py-3 px-3 text-slate-700">{s.contactPerson || "-"}</td>
                    <td className="py-3 px-3 text-slate-500">{s.phone || "-"}</td>
                    <td className="py-3 px-3 text-slate-500 max-w-xs truncate">{s.address || "-"}</td>
                    <td className="py-3 px-3 font-bold text-slate-900">
                      {s.poCount} PO
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal Tambah Supplier */}
      {isSupplierModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-3xl w-full max-w-md p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-extrabold text-base text-slate-900">Tambah Mitra Supplier</h3>
              <button
                onClick={() => setIsSupplierModalOpen(false)}
                className="text-slate-400 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {errorMsg && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" /> {errorMsg}
              </div>
            )}

            <form onSubmit={handleCreateSupplier} className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">
                  Nama Perusahaan / Supplier <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  name="name"
                  required
                  placeholder="Contoh: PT Sumber Pangan Makmur"
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2 text-xs text-slate-900 focus:outline-none focus:border-[#00a4f4]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">
                  Nama Kontak Person (Sales / PIC)
                </label>
                <input
                  type="text"
                  name="contactPerson"
                  placeholder="Contoh: Pak Herman"
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2 text-xs text-slate-900 focus:outline-none focus:border-[#00a4f4]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">No. Telepon / HP</label>
                <input
                  type="tel"
                  name="phone"
                  placeholder="0812xxxxxxxx"
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2 text-xs text-slate-900 focus:outline-none focus:border-[#00a4f4]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Alamat Kantor / Pabrik</label>
                <input
                  type="text"
                  name="address"
                  placeholder="Kawasan Industri / Alamat"
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2 text-xs text-slate-900 focus:outline-none focus:border-[#00a4f4]"
                />
              </div>

              <div className="pt-2 flex gap-2">
                <button
                  type="button"
                  onClick={() => setIsSupplierModalOpen(false)}
                  className="px-5 py-2.5 rounded-full border border-slate-300 hover:bg-slate-100 text-slate-700 font-bold text-xs"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 py-2.5 rounded-full bg-[#00a4f4] hover:bg-[#0095de] text-white font-bold text-xs shadow-md shadow-[#00a4f4]/25 transition-all flex items-center justify-center gap-1.5 disabled:opacity-50"
                >
                  {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Simpan Supplier"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Buat PO Baru */}
      {isPoModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-3xl w-full max-w-lg p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-extrabold text-base text-slate-900">Buat Purchase Order (PO) Baru</h3>
              <button onClick={() => setIsPoModalOpen(false)} className="text-slate-400 hover:text-slate-700">
                <X className="w-5 h-5" />
              </button>
            </div>

            {errorMsg && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" /> {errorMsg}
              </div>
            )}

            <form onSubmit={handleCreatePO} className="space-y-3.5">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    Pilih Supplier <span className="text-rose-500">*</span>
                  </label>
                  <select
                    name="supplierId"
                    required
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-[#00a4f4]"
                  >
                    {suppliers.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    Gudang Penerima <span className="text-rose-500">*</span>
                  </label>
                  <select
                    name="warehouseId"
                    required
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-[#00a4f4]"
                  >
                    {warehouses.map((w) => (
                      <option key={w.id} value={w.id}>
                        {w.name} ({w.code})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">
                  Produk yang Dipesan <span className="text-rose-500">*</span>
                </label>
                <select
                  name="productId"
                  value={selectedProductId}
                  onChange={(e) => handleProductChange(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-[#00a4f4]"
                >
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} [{p.sku}]
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    Jumlah Pesanan (Qty)
                  </label>
                  <input
                    type="number"
                    name="quantity"
                    required
                    value={qty || ""}
                    onChange={(e) => setQty(Number(e.target.value))}
                    min="1"
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2 text-xs text-slate-900 focus:outline-none focus:border-[#00a4f4]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    Harga Beli per Unit (Rp)
                  </label>
                  <input
                    type="number"
                    name="unitPrice"
                    required
                    value={unitPrice || ""}
                    onChange={(e) => setUnitPrice(Number(e.target.value))}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2 text-xs text-slate-900 focus:outline-none focus:border-[#00a4f4]"
                  />
                </div>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between text-xs">
                <span className="text-slate-600">Total Nilai PO:</span>
                <span className="font-black text-slate-900 text-sm">
                  {formatCurrency(qty * unitPrice, currency)}
                </span>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Catatan PO</label>
                <input
                  type="text"
                  name="notes"
                  placeholder="Contoh: Pengiriman via ekspedisi langganan"
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2 text-xs text-slate-900 focus:outline-none focus:border-[#00a4f4]"
                />
              </div>

              <div className="pt-2 flex gap-2">
                <button
                  type="button"
                  onClick={() => setIsPoModalOpen(false)}
                  className="px-5 py-2.5 rounded-full border border-slate-300 hover:bg-slate-100 text-slate-700 font-bold text-xs"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 py-2.5 rounded-full bg-[#00a4f4] hover:bg-[#0095de] text-white font-bold text-xs shadow-md shadow-[#00a4f4]/25 transition-all flex items-center justify-center gap-1.5 disabled:opacity-50"
                >
                  {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Kirim & Terima PO"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
