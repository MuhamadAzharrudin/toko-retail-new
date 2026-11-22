"use client";

import { useState } from "react";
import { formatCurrency, formatDate } from "@/src/lib/utils";
import { openShiftAction, closeShiftAction } from "@/src/actions/shifts";
import {
  Clock,
  Plus,
  Lock,
  X,
  Loader2,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";

interface ShiftItem {
  id: string;
  cashRegisterName: string;
  cashierName: string;
  startTime: string;
  endTime: string | null;
  startingCash: number;
  expectedCash: number;
  actualCash: number | null;
  cashDifference: number | null;
  totalSales: number;
  status: string;
  salesCount: number;
}

interface CashRegisterOption {
  id: string;
  name: string;
  code: string;
}

interface ShiftsManagerViewProps {
  shifts: ShiftItem[];
  registers: CashRegisterOption[];
  currency: string;
}

export default function ShiftsManagerView({
  shifts,
  registers,
  currency,
}: ShiftsManagerViewProps) {
  const [isOpenShiftModal, setIsOpenShiftModal] = useState(false);
  const [closingShift, setClosingShift] = useState<ShiftItem | null>(null);
  const [actualCash, setActualCash] = useState<number>(0);
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleOpenShift = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg(null);

    const formData = new FormData(e.currentTarget);
    const res = await openShiftAction(formData);
    setLoading(false);

    if (res.success) {
      setIsOpenShiftModal(false);
    } else {
      setErrorMsg(res.error || "Gagal membuka shift.");
    }
  };

  const handleCloseShift = async () => {
    if (!closingShift) return;
    setLoading(true);
    setErrorMsg(null);

    const res = await closeShiftAction(closingShift.id, actualCash, notes);
    setLoading(false);

    if (res.success) {
      setClosingShift(null);
      setActualCash(0);
      setNotes("");
    } else {
      setErrorMsg(res.error || "Gagal menutup shift.");
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-black text-slate-900 tracking-tight">Manajemen Shift Kasir</h1>
          <p className="text-xs text-slate-500">
            Riwayat pembukaan shift kasir, modal kas awal, total omset shift, dan rekonsiliasi kas riil.
          </p>
        </div>

        <button
          onClick={() => {
            setErrorMsg(null);
            setIsOpenShiftModal(true);
          }}
          className="px-4 py-2 rounded-full bg-[#00a4f4] hover:bg-[#0095de] text-white text-xs font-bold shadow-md shadow-[#00a4f4]/25 transition-all flex items-center gap-1.5 self-start sm:self-auto"
        >
          <Plus className="w-3.5 h-3.5" /> Buka Shift Kasir Baru
        </button>
      </div>

      <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-2xs">
        {shifts.length === 0 ? (
          <div className="py-8 text-center text-xs text-slate-400">Belum ada riwayat shift kasir.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider text-[10px]">
                  <th className="py-3 px-3">Terminal POS</th>
                  <th className="py-3 px-3">Kasir Bertugas</th>
                  <th className="py-3 px-3">Waktu Buka</th>
                  <th className="py-3 px-3">Modal Awal</th>
                  <th className="py-3 px-3">Total Penjualan</th>
                  <th className="py-3 px-3">Status</th>
                  <th className="py-3 px-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {shifts.map((s) => (
                  <tr key={s.id} className="hover:bg-slate-50 transition-colors">
                    <td className="py-3 px-3 font-bold text-slate-900">{s.cashRegisterName}</td>
                    <td className="py-3 px-3 text-slate-700">{s.cashierName}</td>
                    <td className="py-3 px-3 text-slate-500">{formatDate(s.startTime)}</td>
                    <td className="py-3 px-3 text-slate-600">
                      {formatCurrency(s.startingCash, currency)}
                    </td>
                    <td className="py-3 px-3 font-bold text-emerald-600">
                      {formatCurrency(s.totalSales, currency)} ({s.salesCount} struk)
                    </td>
                    <td className="py-3 px-3">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                          s.status === "OPEN"
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                            : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {s.status}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-right">
                      {s.status === "OPEN" && (
                        <button
                          onClick={() => {
                            setClosingShift(s);
                            setActualCash(s.startingCash + s.totalSales);
                            setErrorMsg(null);
                          }}
                          className="px-3 py-1 rounded-full bg-slate-100 hover:bg-rose-50 hover:text-rose-600 text-slate-700 font-bold text-[11px] border border-slate-200 transition-colors"
                        >
                          Tutup Shift
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal Buka Shift */}
      {isOpenShiftModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-3xl w-full max-w-sm p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-extrabold text-base text-slate-900">Buka Shift Kasir</h3>
              <button onClick={() => setIsOpenShiftModal(false)} className="text-slate-400 hover:text-slate-700">
                <X className="w-5 h-5" />
              </button>
            </div>

            {errorMsg && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" /> {errorMsg}
              </div>
            )}

            <form onSubmit={handleOpenShift} className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">
                  Terminal Register POS
                </label>
                <select
                  name="cashRegisterId"
                  required
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-[#00a4f4]"
                >
                  {registers.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.name} ({r.code})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">
                  Modal Uang Tunai Awal di Laci (Rp)
                </label>
                <input
                  type="number"
                  name="startingCash"
                  defaultValue="200000"
                  required
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2 text-xs text-slate-900 font-bold focus:outline-none focus:border-[#00a4f4]"
                />
              </div>

              <div className="pt-2 flex gap-2">
                <button
                  type="button"
                  onClick={() => setIsOpenShiftModal(false)}
                  className="px-5 py-2.5 rounded-full border border-slate-300 hover:bg-slate-100 text-slate-700 font-bold text-xs"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 py-2.5 rounded-full bg-[#00a4f4] hover:bg-[#0095de] text-white font-bold text-xs shadow-md shadow-[#00a4f4]/25 transition-all flex items-center justify-center gap-1.5 disabled:opacity-50"
                >
                  {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Mulai Shift Kasir"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Tutup Shift & Rekonsiliasi */}
      {closingShift && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-3xl w-full max-w-sm p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-extrabold text-base text-slate-900">Tutup Shift & Rekonsiliasi Kas</h3>
              <button onClick={() => setClosingShift(null)} className="text-slate-400 hover:text-slate-700">
                <X className="w-5 h-5" />
              </button>
            </div>

            {errorMsg && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" /> {errorMsg}
              </div>
            )}

            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-500">Modal Kas Awal:</span>
                <span className="font-bold text-slate-800">
                  {formatCurrency(closingShift.startingCash, currency)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Total Omset Kasir:</span>
                <span className="font-bold text-emerald-600">
                  {formatCurrency(closingShift.totalSales, currency)}
                </span>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">
                Hitungan Kas Riil di Laci (Rp)
              </label>
              <input
                type="number"
                value={actualCash || ""}
                onChange={(e) => setActualCash(Number(e.target.value))}
                className="w-full bg-slate-50 border border-slate-300 rounded-full px-4 py-2 text-sm font-bold text-slate-900 focus:outline-none focus:border-[#00a4f4]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Catatan Penutupan</label>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Contoh: Kas fisik cocok, laci diserahkan ke shift berikutnya"
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2 text-xs text-slate-900 focus:outline-none focus:border-[#00a4f4]"
              />
            </div>

            <div className="pt-2 flex gap-2">
              <button
                type="button"
                onClick={() => setClosingShift(null)}
                className="px-5 py-2.5 rounded-full border border-slate-300 hover:bg-slate-100 text-slate-700 font-bold text-xs"
              >
                Batal
              </button>
              <button
                onClick={handleCloseShift}
                disabled={loading}
                className="flex-1 py-2.5 rounded-full bg-[#00a4f4] hover:bg-[#0095de] text-white font-bold text-xs shadow-md shadow-[#00a4f4]/25 transition-all flex items-center justify-center gap-1.5 disabled:opacity-50"
              >
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Selesaikan Tutup Shift"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
