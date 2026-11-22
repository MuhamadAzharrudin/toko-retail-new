"use client";

import { useState, useMemo } from "react";
import { formatCurrency } from "@/src/lib/utils";
import { createExpenseAction, deleteExpenseAction } from "@/src/actions/expenses";
import {
  Wallet,
  Plus,
  Search,
  Trash2,
  X,
  Loader2,
  AlertCircle,
  TrendingDown,
  Calendar,
  Layers,
} from "lucide-react";

interface ExpenseItem {
  id: string;
  category: string;
  amount: number;
  description: string | null;
  date: string;
}

interface ExpensesManagerViewProps {
  expenses: ExpenseItem[];
  currency: string;
}

const DEFAULT_CATEGORIES = [
  "Listrik & Air (PLN / PDAM)",
  "Sewa Tempat & Bangunan",
  "Gaji & Uang Makan Karyawan",
  "Operasional & ATK",
  "Logistik & Transportasi",
  "Promosi & Pemasaran",
  "Lain-lain",
];

export default function ExpensesManagerView({
  expenses,
  currency,
}: ExpensesManagerViewProps) {
  const [search, setSearch] = useState("");
  const [selectedCat, setSelectedCat] = useState("ALL");
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Filtered
  const filtered = useMemo(() => {
    return expenses.filter((e) => {
      const matchCat = selectedCat === "ALL" || e.category === selectedCat;
      const matchSearch =
        !search ||
        e.category.toLowerCase().includes(search.toLowerCase()) ||
        (e.description && e.description.toLowerCase().includes(search.toLowerCase()));
      return matchCat && matchSearch;
    });
  }, [expenses, selectedCat, search]);

  // Aggregate stats
  const totalAmount = useMemo(() => {
    return expenses.reduce((sum, e) => sum + e.amount, 0);
  }, [expenses]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg(null);

    const formData = new FormData(e.currentTarget);
    const res = await createExpenseAction(formData);
    setLoading(false);

    if (res.success) {
      setIsAddOpen(false);
    } else {
      setErrorMsg(res.error || "Gagal mencatat pengeluaran.");
    }
  };

  const handleDelete = async (id: string, cat: string) => {
    if (!confirm(`Hapus pengeluaran "${cat}"?`)) return;
    await deleteExpenseAction(id);
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-black text-slate-900 tracking-tight">
            Pengeluaran & Beban Operasional
          </h1>
          <p className="text-xs text-slate-500">
            Pencatatan biaya harian/bulanan toko (listrik, sewa, gaji, perlengkapan) untuk perhitungan laba bersih.
          </p>
        </div>

        <button
          onClick={() => {
            setErrorMsg(null);
            setIsAddOpen(true);
          }}
          className="px-4 py-2 rounded-full bg-[#00a4f4] hover:bg-[#0095de] text-white text-xs font-bold shadow-md shadow-[#00a4f4]/25 transition-all flex items-center gap-1.5 w-fit"
        >
          <Plus className="w-3.5 h-3.5" /> Catat Pengeluaran Baru
        </button>
      </div>

      {/* Stats Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-2xs flex items-center justify-between">
          <div>
            <div className="text-xs text-slate-500 font-semibold">Total Pengeluaran</div>
            <div className="text-xl font-black text-slate-900 mt-1">
              {formatCurrency(totalAmount, currency)}
            </div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center">
            <TrendingDown className="w-5 h-5" />
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-2xs flex items-center justify-between">
          <div>
            <div className="text-xs text-slate-500 font-semibold">Jumlah Transaksi Biaya</div>
            <div className="text-xl font-black text-slate-900 mt-1">
              {expenses.length} Catatan
            </div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-sky-50 text-[#00a4f4] flex items-center justify-center">
            <Wallet className="w-5 h-5" />
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-2xs flex items-center justify-between">
          <div>
            <div className="text-xs text-slate-500 font-semibold">Status Arus Kas</div>
            <div className="text-xs font-bold text-emerald-600 mt-1 flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block" />
              Tercatat Rapi di Sistem
            </div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <Layers className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Search & Category Filter */}
      <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-2xs flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari kategori atau deskripsi..."
            className="w-full bg-slate-50 border border-slate-200 rounded-full pl-9 pr-4 py-1.5 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-[#00a4f4] focus:ring-2 focus:ring-[#00a4f4]/20"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto">
          <button
            onClick={() => setSelectedCat("ALL")}
            className={`px-3 py-1 rounded-full text-xs font-bold whitespace-nowrap transition-all ${
              selectedCat === "ALL"
                ? "bg-[#00a4f4] text-white shadow-2xs"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            }`}
          >
            Semua ({expenses.length})
          </button>
          {DEFAULT_CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCat(cat)}
              className={`px-3 py-1 rounded-full text-xs font-bold whitespace-nowrap transition-all ${
                selectedCat === cat
                  ? "bg-[#00a4f4] text-white shadow-2xs"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              {cat.split(" (")[0]}
            </button>
          ))}
        </div>
      </div>

      {/* Expenses Table */}
      <div className="rounded-2xl bg-white border border-slate-200 shadow-2xs overflow-hidden">
        {filtered.length === 0 ? (
          <div className="py-16 text-center text-slate-400">
            <Wallet className="w-10 h-10 mx-auto mb-2 text-slate-300" />
            <p className="text-xs font-bold text-slate-600">Belum ada catatan pengeluaran</p>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Klik &quot;Catat Pengeluaran Baru&quot; untuk menambahkan biaya operasional.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/75 text-slate-500 font-bold uppercase tracking-wider text-[10px]">
                  <th className="py-3 px-4">Tanggal</th>
                  <th className="py-3 px-3">Kategori</th>
                  <th className="py-3 px-3">Keterangan / Keperluan</th>
                  <th className="py-3 px-3 text-right">Nominal Biaya</th>
                  <th className="py-3 px-4 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/60 transition-colors">
                    <td className="py-3.5 px-4 font-semibold text-slate-700 flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-slate-400" />
                      {new Date(item.date).toLocaleDateString("id-ID", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </td>
                    <td className="py-3.5 px-3">
                      <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-sky-50 text-[#00a4f4] border border-sky-100">
                        {item.category}
                      </span>
                    </td>
                    <td className="py-3.5 px-3 text-slate-600">
                      {item.description || <span className="text-slate-400 italic">-</span>}
                    </td>
                    <td className="py-3.5 px-3 text-right font-black text-rose-600">
                      -{formatCurrency(item.amount, currency)}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <button
                        onClick={() => handleDelete(item.id, item.category)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                        title="Hapus Catatan"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal Catat Pengeluaran Baru */}
      {isAddOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-3xl w-full max-w-md p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-extrabold text-base text-slate-900">Catat Pengeluaran Baru</h3>
              <button
                onClick={() => setIsAddOpen(false)}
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

            <form onSubmit={handleSubmit} className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">
                  Kategori Pengeluaran <span className="text-rose-500">*</span>
                </label>
                <select
                  name="category"
                  required
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2 text-xs text-slate-900 font-semibold focus:outline-none focus:border-[#00a4f4]"
                >
                  {DEFAULT_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">
                  Nominal Pengeluaran (Rp) <span className="text-rose-500">*</span>
                </label>
                <input
                  type="number"
                  name="amount"
                  required
                  min={1}
                  placeholder="Contoh: 150000"
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2 text-xs text-slate-900 font-bold focus:outline-none focus:border-[#00a4f4]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">
                  Tanggal Pengeluaran
                </label>
                <input
                  type="date"
                  name="date"
                  defaultValue={new Date().toISOString().split("T")[0]}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2 text-xs text-slate-900 focus:outline-none focus:border-[#00a4f4]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">
                  Keterangan / Keperluan
                </label>
                <textarea
                  name="description"
                  rows={2}
                  placeholder="Contoh: Pembayaran token listrik kasir bulan berjalan"
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2 text-xs text-slate-900 focus:outline-none focus:border-[#00a4f4]"
                />
              </div>

              <div className="pt-2 flex gap-2">
                <button
                  type="button"
                  onClick={() => setIsAddOpen(false)}
                  className="px-5 py-2.5 rounded-full border border-slate-300 hover:bg-slate-100 text-slate-700 font-bold text-xs"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 py-2.5 rounded-full bg-[#00a4f4] hover:bg-[#0095de] text-white font-bold text-xs shadow-md shadow-[#00a4f4]/25 transition-all flex items-center justify-center gap-1.5 disabled:opacity-50"
                >
                  {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Simpan Pengeluaran"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
