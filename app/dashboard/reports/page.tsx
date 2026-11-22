import { getCurrentBusiness } from "@/src/lib/auth";
import { prisma } from "@/src/lib/prisma";
import { redirect } from "next/navigation";
import { formatCurrency, formatDate } from "@/src/lib/utils";

export default async function ReportsPage() {
  const current = await getCurrentBusiness();
  if (!current) redirect("/login");

  const { business } = current;

  const sales = await prisma.sale.findMany({
    where: { businessId: business.id },
    include: {
      customer: true,
      createdBy: true,
      items: true,
      payments: true,
    },
    orderBy: { createdAt: "desc" },
  });

  const totalRevenue = sales.reduce((acc, s) => acc + Number(s.total), 0);
  const totalItemsSold = sales.reduce((acc, s) => acc + s.items.reduce((sum, item) => sum + item.quantity, 0), 0);

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div>
        <h1 className="text-xl font-black text-slate-900 tracking-tight">Laporan Penjualan</h1>
        <p className="text-xs text-slate-500">
          Ringkasan histori transaksi, pendapatan kotor, dan rincian metode pembayaran.
        </p>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-2xs">
          <div className="text-xs text-slate-500 font-semibold mb-1">Total Omset Penjualan</div>
          <div className="text-xl font-black text-emerald-600">
            {formatCurrency(totalRevenue, business.currency)}
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-2xs">
          <div className="text-xs text-slate-500 font-semibold mb-1">Total Struk Dikeluarkan</div>
          <div className="text-xl font-black text-slate-900">{sales.length} Invoice</div>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-2xs">
          <div className="text-xs text-slate-500 font-semibold mb-1">Total Produk Terjual</div>
          <div className="text-xl font-black text-[#00a4f4]">{totalItemsSold} Pcs/Unit</div>
        </div>
      </div>

      {/* Sales List */}
      <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-2xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider text-[10px]">
                <th className="py-3 px-3">No. Invoice</th>
                <th className="py-3 px-3">Waktu</th>
                <th className="py-3 px-3">Kasir</th>
                <th className="py-3 px-3">Pelanggan</th>
                <th className="py-3 px-3">Metode Bayar</th>
                <th className="py-3 px-3">Item</th>
                <th className="py-3 px-3 text-right">Total Transaksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {sales.map((s) => (
                <tr key={s.id} className="hover:bg-slate-50 transition-colors">
                  <td className="py-3 px-3 font-bold text-slate-900">{s.invoiceNumber}</td>
                  <td className="py-3 px-3 text-slate-500" suppressHydrationWarning>{formatDate(s.createdAt)}</td>
                  <td className="py-3 px-3 text-slate-700">{s.createdBy.name}</td>
                  <td className="py-3 px-3 text-slate-600">{s.customer?.name || "Pelanggan Umum"}</td>
                  <td className="py-3 px-3">
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-700">
                      {s.payments[0]?.method || "CASH"}
                    </span>
                  </td>
                  <td className="py-3 px-3 text-slate-500">
                    {s.items.reduce((sum, item) => sum + item.quantity, 0)} qty
                  </td>
                  <td className="py-3 px-3 text-right font-black text-slate-900">
                    {formatCurrency(Number(s.total), business.currency)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
