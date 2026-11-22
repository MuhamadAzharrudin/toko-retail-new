"use client";

import { useState } from "react";
import { formatDate } from "@/src/lib/utils";
import { createStockTransferAction } from "@/src/actions/warehouses";
import {
  Warehouse,
  ArrowRightLeft,
  Building,
  Plus,
  X,
  Loader2,
  AlertCircle,
} from "lucide-react";

interface WarehouseItem {
  id: string;
  name: string;
  code: string;
  isDefault: boolean;
  branchName: string | null;
  skuCount: number;
}

interface TransferItem {
  id: string;
  transferNumber: string;
  sourceWarehouseName: string;
  destWarehouseName: string;
  status: string;
  createdByName: string;
  createdAt: string;
}

interface ProductOption {
  id: string;
  name: string;
  sku: string;
}

interface WarehouseManagerViewProps {
  warehouses: WarehouseItem[];
  transfers: TransferItem[];
  products: ProductOption[];
}

export default function WarehouseManagerView({
  warehouses,
  transfers,
  products,
}: WarehouseManagerViewProps) {
  const [isTransferModalOpen, setIsTransferModalOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleCreateTransfer = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg(null);

    const formData = new FormData(e.currentTarget);
    const res = await createStockTransferAction(formData);
    setLoading(false);

    if (res.success) {
      setIsTransferModalOpen(false);
    } else {
      setErrorMsg(res.error || "Gagal memproses transfer stok.");
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-black text-slate-900 tracking-tight">Gudang & Transfer Stok</h1>
          <p className="text-xs text-slate-500">
            Manajemen multi-lokasi gudang pusat, gudang toko cabang, serta pelacakan alur transfer antar gudang.
          </p>
        </div>

        <button
          onClick={() => {
            setErrorMsg(null);
            setIsTransferModalOpen(true);
          }}
          className="px-4 py-2 rounded-full bg-[#00a4f4] hover:bg-[#0095de] text-white text-xs font-bold shadow-md shadow-[#00a4f4]/25 transition-all flex items-center gap-1.5 self-start sm:self-auto"
        >
          <ArrowRightLeft className="w-3.5 h-3.5" /> Transfer Stok Antar Gudang
        </button>
      </div>

      {/* Warehouse Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {warehouses.map((wh) => (
          <div key={wh.id} className="p-5 rounded-2xl bg-white border border-slate-200 shadow-2xs">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[10px] font-mono text-[#00a4f4] font-bold">{wh.code}</span>
              {wh.isDefault && (
                <span className="px-2.5 py-0.5 rounded-full text-[9px] font-bold bg-sky-50 text-[#00a4f4] border border-sky-200">
                  Gudang Utama
                </span>
              )}
            </div>
            <div className="font-bold text-sm text-slate-900">{wh.name}</div>
            <div className="text-xs text-slate-500 mt-1 flex items-center gap-1">
              <Building className="w-3.5 h-3.5 text-slate-400" />
              {wh.branchName || "Pusat Distribusi"}
            </div>
            <div className="mt-3 pt-3 border-t border-slate-100 text-[11px] text-slate-600">
              Total SKU tersimpan: <strong className="text-slate-900">{wh.skuCount} item</strong>
            </div>
          </div>
        ))}
      </div>

      {/* Stock Transfers Table */}
      <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-2xs">
        <h2 className="text-sm font-bold text-slate-900 mb-3 flex items-center gap-2">
          <ArrowRightLeft className="w-4 h-4 text-[#00a4f4]" /> Riwayat Transfer Stok Antar Gudang
        </h2>
        {transfers.length === 0 ? (
          <div className="py-8 text-center text-xs text-slate-400">Belum ada transfer stok.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider text-[10px]">
                  <th className="py-3 px-3">No. Transfer</th>
                  <th className="py-3 px-3">Gudang Asal</th>
                  <th className="py-3 px-3">Gudang Tujuan</th>
                  <th className="py-3 px-3">Status</th>
                  <th className="py-3 px-3">Dibuat Oleh</th>
                  <th className="py-3 px-3">Waktu</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {transfers.map((t) => (
                  <tr key={t.id} className="hover:bg-slate-50 transition-colors">
                    <td className="py-3 px-3 font-bold text-slate-900">{t.transferNumber}</td>
                    <td className="py-3 px-3 text-slate-700">{t.sourceWarehouseName}</td>
                    <td className="py-3 px-3 text-slate-700">{t.destWarehouseName}</td>
                    <td className="py-3 px-3">
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-sky-50 text-[#00a4f4] border border-sky-200">
                        {t.status}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-slate-600">{t.createdByName}</td>
                    <td className="py-3 px-3 text-slate-500">{formatDate(t.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal Transfer Stok */}
      {isTransferModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-3xl w-full max-w-md p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-extrabold text-base text-slate-900">Buat Transfer Stok Antar Gudang</h3>
              <button
                onClick={() => setIsTransferModalOpen(false)}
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

            <form onSubmit={handleCreateTransfer} className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">
                  Gudang Asal (Pengirim)
                </label>
                <select
                  name="sourceWarehouseId"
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

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">
                  Gudang Tujuan (Penerima)
                </label>
                <select
                  name="destWarehouseId"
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

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Produk</label>
                <select
                  name="productId"
                  required
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-[#00a4f4]"
                >
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} [{p.sku}]
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">
                  Jumlah Transfer (Qty)
                </label>
                <input
                  type="number"
                  name="quantity"
                  required
                  defaultValue="10"
                  min="1"
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2 text-xs text-slate-900 focus:outline-none focus:border-[#00a4f4]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Catatan</label>
                <input
                  type="text"
                  name="notes"
                  placeholder="Contoh: Pengiriman stok toko mingguan"
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2 text-xs text-slate-900 focus:outline-none focus:border-[#00a4f4]"
                />
              </div>

              <div className="pt-2 flex gap-2">
                <button
                  type="button"
                  onClick={() => setIsTransferModalOpen(false)}
                  className="px-5 py-2.5 rounded-full border border-slate-300 hover:bg-slate-100 text-slate-700 font-bold text-xs"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 py-2.5 rounded-full bg-[#00a4f4] hover:bg-[#0095de] text-white font-bold text-xs shadow-md shadow-[#00a4f4]/25 transition-all flex items-center justify-center gap-1.5 disabled:opacity-50"
                >
                  {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Kirim Transfer Stok"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
