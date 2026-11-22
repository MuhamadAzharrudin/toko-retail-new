import { getCurrentBusiness } from "@/src/lib/auth";
import { prisma } from "@/src/lib/prisma";
import { redirect } from "next/navigation";
import Link from "next/link";
import { formatCurrency, formatDate } from "@/src/lib/utils";
import {
  DollarSign,
  ShoppingCart,
  Package,
  AlertTriangle,
  Store,
  Building2,
  TrendingUp,
  ArrowRight,
} from "lucide-react";

export default async function DashboardPage() {
  const current = await getCurrentBusiness();
  if (!current) redirect("/login");

  const { business } = current;
  const isStore = business.businessType === "STORE";

  // Fetch metrics in parallel from PostgreSQL
  const [totalProducts, lowStockCount, recentSales, salesStats] = await Promise.all([
    prisma.product.count({
      where: { businessId: business.id, isActive: true },
    }),
    prisma.inventory.count({
      where: {
        businessId: business.id,
        quantity: { lte: business.settings?.lowStockThreshold ?? 5 },
      },
    }),
    prisma.sale.findMany({
      where: { businessId: business.id },
      orderBy: { createdAt: "desc" },
      take: 5,
      include: {
        customer: true,
        createdBy: true,
        items: true,
      },
    }),
    prisma.sale.aggregate({
      where: { businessId: business.id },
      _sum: { total: true },
      _count: { id: true },
    }),
  ]);

  const totalRevenue = Number(salesStats._sum.total ?? 0);
  const totalTransactions = salesStats._count.id;

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Welcome Banner: Clean White Card */}
      <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-2xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span
              className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${
                isStore
                  ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                  : "bg-sky-50 text-sky-700 border border-sky-200"
              }`}
            >
              {isStore ? "Mode Toko (UMKM)" : "Mode Retail Modern"}
            </span>
            <span className="text-xs text-slate-500">Selamat datang kembali</span>
          </div>
          <h1 className="text-2xl font-black tracking-tight text-slate-900">{business.name}</h1>
          <p className="text-xs text-slate-600 mt-1">
            {isStore
              ? "Kelola transaksi kasir, pantau stok toko, dan pembukuan kasbon pelanggan dengan mudah."
              : "Pantau performa penjualan terpusat, inventori gudang pusat (CDC), dan pasokan barang toko."}
          </p>
        </div>

        <Link
          href="/pos"
          className="px-5 py-2.5 rounded-full bg-[#00a4f4] hover:bg-[#0095de] text-white font-bold text-xs shadow-md shadow-[#00a4f4]/25 transition-all flex items-center gap-2 shrink-0"
        >
          <ShoppingCart className="w-4 h-4" /> Buka Kasir POS Sekarang
        </Link>
      </div>

      {/* KPI Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Revenue */}
        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-slate-500">Total Penjualan</span>
            <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <div className="text-xl font-black text-slate-900 tracking-tight">
            {formatCurrency(totalRevenue, business.currency)}
          </div>
          <div className="text-[11px] text-emerald-600 font-semibold mt-1 flex items-center gap-1">
            <TrendingUp className="w-3 h-3" /> Berdasarkan transaksi riil
          </div>
        </div>

        {/* Total Transactions */}
        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-slate-500">Total Transaksi</span>
            <div className="w-8 h-8 rounded-lg bg-sky-50 text-[#00a4f4] flex items-center justify-center">
              <ShoppingCart className="w-4 h-4" />
            </div>
          </div>
          <div className="text-xl font-black text-slate-900 tracking-tight">
            {totalTransactions} <span className="text-xs font-normal text-slate-500">invoice</span>
          </div>
          <div className="text-[11px] text-slate-500 mt-1">Struk tercatat</div>
        </div>

        {/* Total Products */}
        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-slate-500">Katalog Produk Aktif</span>
            <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <Package className="w-4 h-4" />
            </div>
          </div>
          <div className="text-xl font-black text-slate-900 tracking-tight">
            {totalProducts} <span className="text-xs font-normal text-slate-500">SKU</span>
          </div>
          <div className="text-[11px] text-slate-500 mt-1">Tersedia untuk dijual</div>
        </div>

        {/* Low Stock Alert */}
        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-slate-500">Peringatan Stok Menipis</span>
            <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
              <AlertTriangle className="w-4 h-4" />
            </div>
          </div>
          <div className="text-xl font-black text-amber-600 tracking-tight">
            {lowStockCount} <span className="text-xs font-normal text-slate-500">item</span>
          </div>
          <div className="text-[11px] text-slate-500 mt-1">
            ≤ {business.settings?.lowStockThreshold ?? 5} unit tersisa
          </div>
        </div>
      </div>

      {/* Recent Sales Table */}
      <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-2xs">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-base font-bold text-slate-900 tracking-tight">
              Transaksi Penjualan Terkini
            </h2>
            <p className="text-xs text-slate-500">5 transaksi kasir terakhir yang berhasil dicatat</p>
          </div>
          <Link
            href="/dashboard/reports"
            className="text-xs font-bold text-[#00a4f4] hover:underline flex items-center gap-1"
          >
            Lihat Semua <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {recentSales.length === 0 ? (
          <div className="py-12 text-center text-slate-400 text-xs">
            Belum ada transaksi penjualan yang tercatat. Buka Kasir POS untuk mulai bertransaksi!
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider text-[10px]">
                  <th className="py-3 px-3">No. Invoice</th>
                  <th className="py-3 px-3">Waktu</th>
                  <th className="py-3 px-3">Pelanggan</th>
                  <th className="py-3 px-3">Kasir</th>
                  <th className="py-3 px-3">Status</th>
                  <th className="py-3 px-3 text-right">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {recentSales.map((sale) => (
                  <tr key={sale.id} className="hover:bg-slate-50 transition-colors">
                    <td className="py-3 px-3 font-bold text-slate-900">{sale.invoiceNumber}</td>
                    <td className="py-3 px-3 text-slate-500" suppressHydrationWarning>{formatDate(sale.createdAt)}</td>
                    <td className="py-3 px-3 text-slate-700">
                      {sale.customer?.name ?? "Pelanggan Umum"}
                    </td>
                    <td className="py-3 px-3 text-slate-600">{sale.createdBy.name}</td>
                    <td className="py-3 px-3">
                      <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                        {sale.paymentStatus}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-right font-black text-slate-900">
                      {formatCurrency(Number(sale.total), business.currency)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
