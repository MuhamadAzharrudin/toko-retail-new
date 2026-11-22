"use client";

import { useState } from "react";
import { formatCurrency } from "@/src/lib/utils";
import { createCustomerAction, payCustomerDebtAction } from "@/src/actions/customers";
import {
  Users,
  UserPlus,
  Search,
  DollarSign,
  X,
  Loader2,
  AlertCircle,
  CheckCircle,
} from "lucide-react";

interface CustomerItem {
  id: string;
  name: string;
  phone: string | null;
  address: string | null;
  tier: string;
  totalSpent: number;
  points: number;
  debtBalance: number;
}

interface CustomersManagerViewProps {
  customers: CustomerItem[];
  currency: string;
  isStore: boolean;
}

export default function CustomersManagerView({
  customers,
  currency,
  isStore,
}: CustomersManagerViewProps) {
  const [search, setSearch] = useState("");
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [payModalCustomer, setPayModalCustomer] = useState<CustomerItem | null>(null);
  const [payAmount, setPayAmount] = useState<number>(0);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const filtered = customers.filter(
    (c) =>
      !search ||
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      (c.phone && c.phone.includes(search))
  );

  const handleCreateCustomer = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg(null);

    const formData = new FormData(e.currentTarget);
    const res = await createCustomerAction(formData);
    setLoading(false);

    if (res.success) {
      setIsAddOpen(false);
    } else {
      setErrorMsg(res.error || "Gagal menambahkan pelanggan.");
    }
  };

  const handlePayDebt = async () => {
    if (!payModalCustomer) return;
    setLoading(true);
    setErrorMsg(null);

    const res = await payCustomerDebtAction(payModalCustomer.id, payAmount);
    setLoading(false);

    if (res.success) {
      setPayModalCustomer(null);
      setPayAmount(0);
    } else {
      setErrorMsg(res.error || "Gagal memproses pembayaran.");
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-black text-slate-900 tracking-tight">
            {isStore ? "Pelanggan & Kasbon" : "CRM & Manajemen Member"}
          </h1>
          <p className="text-xs text-slate-500">
            {isStore
              ? "Kelola data kontak pelanggan tetap dan catatan utang / kasbon toko."
              : "Kelola keanggotaan loyalty tier, akumulasi poin, dan total belanja pelanggan."}
          </p>
        </div>

        <button
          onClick={() => {
            setErrorMsg(null);
            setIsAddOpen(true);
          }}
          className="px-4 py-2 rounded-full bg-[#00a4f4] hover:bg-[#0095de] text-white text-xs font-bold shadow-md shadow-[#00a4f4]/25 transition-all flex items-center gap-1.5 self-start sm:self-auto"
        >
          <UserPlus className="w-3.5 h-3.5" /> Tambah Pelanggan
        </button>
      </div>

      <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-2xs">
        <div className="mb-4 relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari nama atau telepon pelanggan..."
            className="w-full bg-slate-50 border border-slate-200 rounded-full pl-9 pr-4 py-1.5 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-[#00a4f4]"
          />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider text-[10px]">
                <th className="py-3 px-3">Nama Pelanggan</th>
                <th className="py-3 px-3">No. Telepon</th>
                <th className="py-3 px-3">Tier Status</th>
                <th className="py-3 px-3">Total Belanja</th>
                {isStore ? (
                  <th className="py-3 px-3 text-amber-700">Kasbon / Piutang</th>
                ) : (
                  <th className="py-3 px-3 text-[#00a4f4]">Poin Loyalty</th>
                )}
                {isStore && <th className="py-3 px-3 text-right">Aksi</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((c) => (
                <tr key={c.id} className="hover:bg-slate-50 transition-colors">
                  <td className="py-3 px-3 font-bold text-slate-900">{c.name}</td>
                  <td className="py-3 px-3 text-slate-500">{c.phone || "-"}</td>
                  <td className="py-3 px-3">
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-sky-50 text-[#00a4f4] border border-sky-200">
                      {c.tier}
                    </span>
                  </td>
                  <td className="py-3 px-3 font-bold text-slate-800">
                    {formatCurrency(c.totalSpent, currency)}
                  </td>
                  {isStore ? (
                    <td className="py-3 px-3 font-bold text-amber-600">
                      {c.debtBalance > 0 ? formatCurrency(c.debtBalance, currency) : "Lunas (Rp 0)"}
                    </td>
                  ) : (
                    <td className="py-3 px-3 font-black text-[#00a4f4]">{c.points} Pts</td>
                  )}
                  {isStore && (
                    <td className="py-3 px-3 text-right">
                      {c.debtBalance > 0 && (
                        <button
                          onClick={() => {
                            setPayModalCustomer(c);
                            setPayAmount(c.debtBalance);
                            setErrorMsg(null);
                          }}
                          className="px-3 py-1 rounded-full bg-amber-50 hover:bg-amber-100 text-amber-700 font-bold text-[11px] border border-amber-200 transition-colors"
                        >
                          Bayar Kasbon
                        </button>
                      )}
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Tambah Pelanggan */}
      {isAddOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-3xl w-full max-w-md p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-extrabold text-base text-slate-900">Tambah Pelanggan Baru</h3>
              <button onClick={() => setIsAddOpen(false)} className="text-slate-400 hover:text-slate-700">
                <X className="w-5 h-5" />
              </button>
            </div>

            {errorMsg && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" /> {errorMsg}
              </div>
            )}

            <form onSubmit={handleCreateCustomer} className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">
                  Nama Pelanggan <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  name="name"
                  required
                  placeholder="Contoh: Ibu Siti Maryam"
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2 text-xs text-slate-900 focus:outline-none focus:border-[#00a4f4]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">
                  Nomor WhatsApp / Telepon
                </label>
                <input
                  type="tel"
                  name="phone"
                  placeholder="0812xxxxxxxx"
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2 text-xs text-slate-900 focus:outline-none focus:border-[#00a4f4]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">
                  Alamat / Catatan Tempat Tinggal
                </label>
                <input
                  type="text"
                  name="address"
                  placeholder="Contoh: Rumah blok B No. 4"
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2 text-xs text-slate-900 focus:outline-none focus:border-[#00a4f4]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Tier / Kategori Member</label>
                <select
                  name="tier"
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-[#00a4f4]"
                >
                  <option value="REGULAR">REGULAR (Umum)</option>
                  <option value="VIP">VIP (Langganan Tetap)</option>
                  <option value="GOLD">GOLD (Grosir / Reseller)</option>
                </select>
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
                  {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Simpan Pelanggan"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Bayar Kasbon */}
      {payModalCustomer && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-3xl w-full max-w-sm p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-extrabold text-base text-slate-900">Pelunasan Kasbon</h3>
              <button onClick={() => setPayModalCustomer(null)} className="text-slate-400 hover:text-slate-700">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-xs">
              <div className="text-amber-800">Pelanggan: <strong className="text-slate-900">{payModalCustomer.name}</strong></div>
              <div className="text-amber-900 mt-1">
                Sisa Hutang: <strong className="font-bold">{formatCurrency(payModalCustomer.debtBalance, currency)}</strong>
              </div>
            </div>

            {errorMsg && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs">
                {errorMsg}
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">
                Nominal Pembayaran (Rp)
              </label>
              <input
                type="number"
                value={payAmount || ""}
                onChange={(e) => setPayAmount(Number(e.target.value))}
                className="w-full bg-slate-50 border border-slate-300 rounded-full px-4 py-2 text-sm font-bold text-slate-900 focus:outline-none focus:border-[#00a4f4]"
              />
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setPayAmount(payModalCustomer.debtBalance)}
                className="px-3 py-1 rounded-full bg-slate-100 text-slate-700 text-[11px] font-bold"
              >
                Bayar Lunas
              </button>
            </div>

            <div className="pt-2 flex gap-2">
              <button
                type="button"
                onClick={() => setPayModalCustomer(null)}
                className="px-5 py-2.5 rounded-full border border-slate-300 hover:bg-slate-100 text-slate-700 font-bold text-xs"
              >
                Batal
              </button>
              <button
                onClick={handlePayDebt}
                disabled={loading || payAmount <= 0}
                className="flex-1 py-2.5 rounded-full bg-[#00a4f4] hover:bg-[#0095de] text-white font-bold text-xs shadow-md shadow-[#00a4f4]/25 transition-all flex items-center justify-center gap-1.5 disabled:opacity-50"
              >
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Konfirmasi Bayar"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
