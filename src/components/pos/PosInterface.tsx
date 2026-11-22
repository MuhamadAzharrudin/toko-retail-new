"use client";

import { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import { formatCurrency } from "@/src/lib/utils";
import { processSaleAction, CartItemInput } from "@/src/actions/pos";
import { PaymentMethod } from "@prisma/client";
import {
  Search,
  ShoppingCart,
  Trash2,
  Plus,
  Minus,
  ArrowLeft,
  CreditCard,
  QrCode,
  Banknote,
  CheckCircle,
  Receipt,
  User,
  X,
  AlertCircle,
  Barcode,
  Printer,
  Package,
} from "lucide-react";

interface ProductItem {
  id: string;
  name: string;
  sku: string;
  barcode: string | null;
  image?: string | null;
  sellPrice: number;
  buyPrice: number;
  unit: string;
  category: { id: string; name: string } | null;
  stock: number;
}

interface CategoryItem {
  id: string;
  name: string;
  slug: string;
  color: string | null;
}

interface CustomerItem {
  id: string;
  name: string;
  phone: string | null;
  tier: string;
}

interface PosInterfaceProps {
  businessName: string;
  businessType: string;
  currency: string;
  taxRate: number;
  enableTax: boolean;
  products: ProductItem[];
  categories: CategoryItem[];
  customers: CustomerItem[];
}

interface CartItem extends CartItemInput {
  maxStock: number;
  image?: string | null;
}

interface ReceiptInfo {
  invoiceNumber: string;
  total: number;
  subtotal: number;
  discount: number;
  tax: number;
  change: number;
  cashGiven: number;
  paymentMethod: PaymentMethod;
  date: string;
  items: CartItem[];
  customerName: string;
}

export default function PosInterface({
  businessName,
  businessType,
  currency,
  taxRate,
  enableTax,
  products,
  categories,
  customers,
}: PosInterfaceProps) {
  const [search, setSearch] = useState("");
  const [selectedCat, setSelectedCat] = useState<string>("ALL");
  const [cart, setCart] = useState<CartItem[]>([]);
  const [selectedCustomer, setSelectedCustomer] = useState<string>("");
  const [discountPercent, setDiscountPercent] = useState<number>(0);
  const [isMobileCartOpen, setIsMobileCartOpen] = useState(false);

  // Payment Modal State
  const [isPayModalOpen, setIsPayModalOpen] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(PaymentMethod.CASH);
  const [cashGiven, setCashGiven] = useState<number>(0);
  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Receipt Modal State
  const [receiptData, setReceiptData] = useState<ReceiptInfo | null>(null);
  const [lastScanned, setLastScanned] = useState<string | null>(null);

  // Hardware Barcode Scanner Listener
  useEffect(() => {
    let buffer = "";
    let lastKeyTime = Date.now();

    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't intercept if user is typing in form inputs (inputs or textareas)
      const target = e.target as HTMLElement;
      if (
        target.tagName === "INPUT" ||
        target.tagName === "TEXTAREA" ||
        target.tagName === "SELECT"
      ) {
        return;
      }

      const currentTime = Date.now();
      // Most hardware scanners output characters within 20-50ms
      if (currentTime - lastKeyTime > 120) {
        buffer = "";
      }
      lastKeyTime = currentTime;

      if (e.key === "Enter") {
        if (buffer.length >= 3) {
          const scannedCode = buffer.trim().toLowerCase();
          const found = products.find(
            (p) =>
              (p.barcode && p.barcode.toLowerCase() === scannedCode) ||
              p.sku.toLowerCase() === scannedCode
          );

          if (found) {
            addToCart(found);
            setLastScanned(`✓ Barcode [${found.name}] ditambahkan`);
            setTimeout(() => setLastScanned(null), 3500);
          }
        }
        buffer = "";
      } else if (e.key.length === 1) {
        buffer += e.key;
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [products]);

  // Filtered products
  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const matchCat = selectedCat === "ALL" || p.category?.id === selectedCat;
      const matchSearch =
        !search ||
        p.name.toLowerCase().includes(search.toLowerCase()) ||
        p.sku.toLowerCase().includes(search.toLowerCase()) ||
        (p.barcode && p.barcode.includes(search));
      return matchCat && matchSearch;
    });
  }, [products, selectedCat, search]);

  // Cart operations
  const addToCart = (product: ProductItem) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.productId === product.id);
      if (existing) {
        return prev.map((item) =>
          item.productId === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [
        ...prev,
        {
          productId: product.id,
          name: product.name,
          sku: product.sku,
          image: product.image,
          quantity: 1,
          unitPrice: product.sellPrice,
          costPrice: product.buyPrice,
          maxStock: product.stock,
        },
      ];
    });
  };

  const updateQuantity = (productId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) => {
          if (item.productId === productId) {
            const newQty = item.quantity + delta;
            return newQty > 0 ? { ...item, quantity: newQty } : null;
          }
          return item;
        })
        .filter(Boolean) as CartItem[]
    );
  };

  const clearCart = () => {
    setCart([]);
    setDiscountPercent(0);
    setSelectedCustomer("");
  };

  // Calculations
  const subtotal = useMemo(() => {
    return cart.reduce((acc, item) => acc + item.quantity * item.unitPrice, 0);
  }, [cart]);

  const discountAmount = useMemo(() => {
    return Math.round((subtotal * discountPercent) / 100);
  }, [subtotal, discountPercent]);

  const taxAmount = useMemo(() => {
    if (!enableTax) return 0;
    return Math.round(((subtotal - discountAmount) * taxRate) / 100);
  }, [subtotal, discountAmount, enableTax, taxRate]);

  const finalTotal = subtotal - discountAmount + taxAmount;
  const change = Math.max(0, cashGiven - finalTotal);

  // Quick cash buttons
  const quickCashPresets = [finalTotal, 20000, 50000, 100000, 200000, 500000].filter(
    (val, idx, arr) => val > 0 && arr.indexOf(val) === idx
  );

  const openCheckout = () => {
    if (cart.length === 0) return;
    setCashGiven(finalTotal);
    setErrorMsg(null);
    setIsPayModalOpen(true);
  };

  const handleCheckout = async () => {
    if (paymentMethod === PaymentMethod.CASH && cashGiven < finalTotal) {
      setErrorMsg("Jumlah uang tunai kurang dari total belanja.");
      return;
    }

    setIsProcessing(true);
    setErrorMsg(null);

    const res = await processSaleAction({
      items: cart,
      customerId: selectedCustomer || undefined,
      discount: discountAmount,
      tax: taxAmount,
      subtotal,
      total: finalTotal,
      paymentMethod,
      amountPaid: paymentMethod === PaymentMethod.CASH ? cashGiven : finalTotal,
    });

    setIsProcessing(false);

    if (res.success && res.data) {
      setIsPayModalOpen(false);
      setReceiptData({
        invoiceNumber: res.data.invoiceNumber,
        total: Number(res.data.total),
        subtotal,
        discount: discountAmount,
        tax: taxAmount,
        change: Number(res.data.change),
        cashGiven: paymentMethod === PaymentMethod.CASH ? cashGiven : finalTotal,
        paymentMethod,
        date: new Date().toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short" }),
        items: [...cart],
        customerName: customers.find((c) => c.id === selectedCustomer)?.name || "Pelanggan Umum",
      });
      clearCart();
    } else {
      setErrorMsg(res.error || "Gagal memproses pembayaran.");
    }
  };

  return (
    <div className="h-screen w-screen flex flex-col bg-slate-100 text-slate-900 overflow-hidden select-none">
      {/* Top POS Header: Clean White */}
      <header className="h-14 border-b border-slate-200 bg-white px-4 flex items-center justify-between shrink-0 shadow-2xs">
        <div className="flex items-center gap-3">
          <Link
            href="/dashboard"
            className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors flex items-center gap-1.5 text-xs font-bold"
          >
            <ArrowLeft className="w-4 h-4" /> Dashboard
          </Link>
          <div className="h-4 w-px bg-slate-200" />
          <div className="flex items-center gap-2">
            <span className="font-extrabold text-sm text-slate-900 tracking-tight">
              {businessName}
            </span>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
              KASIR AKTIF
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <div className="hidden sm:flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-50 text-[11px] font-bold text-slate-600 border border-slate-200">
            <Barcode className="w-3.5 h-3.5 text-[#00a4f4]" /> Scanner Barcode Aktif
          </div>

          <div className="relative w-36 sm:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari produk..."
              className="w-full bg-slate-50 border border-slate-300 rounded-full pl-9 pr-3 py-1.5 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-[#00a4f4] focus:ring-2 focus:ring-[#00a4f4]/20"
            />
          </div>

          {/* Mobile Cart Toggle Button */}
          <button
            onClick={() => setIsMobileCartOpen(true)}
            className="lg:hidden relative p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors cursor-pointer"
            title="Buka Keranjang"
          >
            <ShoppingCart className="w-4 h-4" />
            {cart.length > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#00a4f4] text-white text-[9px] font-black flex items-center justify-center shadow-xs">
                {cart.reduce((a, b) => a + b.quantity, 0)}
              </span>
            )}
          </button>
        </div>
      </header>

      {/* Floating Barcode Scan Toast */}
      {lastScanned && (
        <div className="fixed top-16 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-full bg-slate-900 text-white text-xs font-bold shadow-lg flex items-center gap-2 animate-bounce">
          <Barcode className="w-4 h-4 text-[#00a4f4]" /> {lastScanned}
        </div>
      )}

      {/* Main Workspace (Split Grid: Left Catalog, Right Cart) */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left: Product Catalog */}
        <div className="flex-1 flex flex-col border-r border-slate-200 overflow-hidden bg-slate-50">
          {/* Category Pills */}
          <div className="p-3 border-b border-slate-200 flex items-center gap-2 overflow-x-auto bg-white shrink-0">
            <button
              onClick={() => setSelectedCat("ALL")}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all ${
                selectedCat === "ALL"
                  ? "bg-[#00a4f4] text-white shadow-sm shadow-[#00a4f4]/25"
                  : "bg-slate-100 text-slate-600 hover:text-slate-900 hover:bg-slate-200"
              }`}
            >
              Semua ({products.length})
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedCat(cat.id)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-all ${
                  selectedCat === cat.id
                    ? "bg-[#00a4f4] text-white shadow-sm shadow-[#00a4f4]/25"
                    : "bg-slate-100 text-slate-600 hover:text-slate-900 hover:bg-slate-200"
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>

          {/* Product Grid */}
          <div className="flex-1 p-4 overflow-y-auto grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-3 content-start">
            {filteredProducts.map((p) => {
              const inCart = cart.find((item) => item.productId === p.id);
              return (
                <button
                  key={p.id}
                  onClick={() => addToCart(p)}
                  className={`p-2.5 rounded-2xl border text-left flex flex-col justify-between transition-all relative group shadow-2xs ${
                    inCart
                      ? "bg-sky-50/80 border-[#00a4f4] ring-2 ring-[#00a4f4]/25 shadow-sm"
                      : "bg-white border-slate-200 hover:border-slate-300 hover:shadow-xs"
                  }`}
                >
                  {/* Foto Produk Terlihat Jelas & Tajam */}
                  <div className="relative w-full h-28 sm:h-32 rounded-xl overflow-hidden bg-slate-100 border border-slate-200/70 mb-2 shrink-0 flex items-center justify-center">
                    {p.image ? (
                      <img
                        src={p.image}
                        alt={p.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    ) : (
                      <div className="flex flex-col items-center justify-center text-slate-400 gap-1">
                        <Package className="w-8 h-8 opacity-40 text-slate-400" />
                        <span className="text-[9px] font-semibold text-slate-400 uppercase tracking-wider">Tanpa Foto</span>
                      </div>
                    )}

                    {inCart && (
                      <span className="absolute top-1.5 right-1.5 px-2 py-0.5 rounded-full bg-[#00a4f4] text-white text-[10px] font-black shadow-md shadow-[#00a4f4]/40 ring-2 ring-white">
                        {inCart.quantity}x
                      </span>
                    )}

                    {p.category && (
                      <span className="absolute bottom-1.5 left-1.5 px-2 py-0.5 rounded-md bg-black/65 backdrop-blur-xs text-white text-[9px] font-bold truncate max-w-[85%]">
                        {p.category.name}
                      </span>
                    )}
                  </div>

                  {/* Info Produk */}
                  <div className="min-w-0">
                    <div className="text-[10px] font-mono text-slate-400 truncate">{p.sku}</div>
                    <div className="font-extrabold text-xs text-slate-900 line-clamp-2 mt-0.5 leading-snug">
                      {p.name}
                    </div>
                  </div>

                  {/* Harga & Stok */}
                  <div className="mt-2.5 flex items-center justify-between pt-2 border-t border-slate-100">
                    <span className="text-xs font-black text-[#00a4f4]">
                      {formatCurrency(p.sellPrice, currency)}
                    </span>
                    <span className="text-[10px] text-slate-500 font-medium">
                      Stok: <strong className="text-slate-800">{p.stock}</strong>
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Backdrop untuk Cart Drawer di Mobile/Tablet */}
        {isMobileCartOpen && (
          <div
            className="lg:hidden fixed inset-0 z-40 bg-slate-900/50 backdrop-blur-xs transition-opacity"
            onClick={() => setIsMobileCartOpen(false)}
          />
        )}

        {/* Right: Cart & Checkout Sidebar (Desktop static w-96, Mobile/Tablet slide-over drawer) */}
        <div
          className={`lg:w-96 bg-white flex flex-col shrink-0 overflow-hidden border-l border-slate-200 shadow-lg ${
            isMobileCartOpen
              ? "fixed inset-y-0 right-0 z-50 w-full max-w-md h-full flex animate-in slide-in-from-right duration-200"
              : "hidden lg:flex"
          }`}
        >
          {/* Cart Header */}
          <div className="p-3.5 border-b border-slate-200 flex items-center justify-between shrink-0 bg-slate-50">
            <div className="flex items-center gap-2">
              <button
                onClick={() => setIsMobileCartOpen(false)}
                className="lg:hidden p-1 -ml-1 rounded-lg text-slate-500 hover:bg-slate-200 mr-1"
                title="Tutup Keranjang"
              >
                <X className="w-4 h-4" />
              </button>
              <ShoppingCart className="w-4 h-4 text-[#00a4f4]" />
              <span className="font-extrabold text-xs text-slate-800 uppercase tracking-wider">
                Keranjang ({cart.reduce((a, b) => a + b.quantity, 0)})
              </span>
            </div>
            {cart.length > 0 && (
              <button
                onClick={clearCart}
                className="text-[11px] text-rose-600 hover:text-rose-700 flex items-center gap-1 font-bold"
              >
                <Trash2 className="w-3.5 h-3.5" /> Kosongkan
              </button>
            )}
          </div>

          {/* Customer Selection */}
          <div className="p-3 border-b border-slate-200 bg-white shrink-0">
            <div className="flex items-center gap-1.5 text-xs text-slate-500 mb-1.5 font-semibold">
              <User className="w-3.5 h-3.5 text-[#00a4f4]" />
              <span>Pelanggan</span>
            </div>
            <select
              value={selectedCustomer}
              onChange={(e) => setSelectedCustomer(e.target.value)}
              className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-1.5 text-xs text-slate-800 focus:outline-none focus:border-[#00a4f4]"
            >
              <option value="">Pelanggan Umum (Walk-in)</option>
              {customers.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} {c.phone ? `(${c.phone})` : ""} [{c.tier}]
                </option>
              ))}
            </select>
          </div>

          {/* Cart Items List */}
          <div className="flex-1 overflow-y-auto p-3 space-y-2 bg-slate-50/50">
            {cart.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-6 text-slate-400">
                <ShoppingCart className="w-10 h-10 mb-2 opacity-30 text-slate-500" />
                <div className="text-xs font-bold text-slate-600">Keranjang masih kosong</div>
                <div className="text-[11px] text-slate-400 mt-1">
                  Klik produk di sebelah kiri untuk menambahkan item belanja
                </div>
              </div>
            ) : (
              cart.map((item) => (
                <div
                  key={item.productId}
                  className="p-2 rounded-xl bg-white border border-slate-200 flex items-center justify-between gap-2.5 shadow-2xs"
                >
                  <div className="w-9 h-9 rounded-lg bg-slate-100 border border-slate-200 overflow-hidden shrink-0 flex items-center justify-center">
                    {item.image ? (
                      <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                    ) : (
                      <Package className="w-4 h-4 text-slate-400" />
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-bold text-slate-800 truncate">{item.name}</div>
                    <div className="text-[11px] text-slate-500 mt-0.5">
                      {formatCurrency(item.unitPrice, currency)}
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      onClick={() => updateQuantity(item.productId, -1)}
                      className="w-6 h-6 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center text-xs transition-colors"
                    >
                      <Minus className="w-3 h-3" />
                    </button>
                    <span className="w-6 text-center font-bold text-xs text-slate-800">
                      {item.quantity}
                    </span>
                    <button
                      onClick={() => updateQuantity(item.productId, 1)}
                      className="w-6 h-6 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center text-xs transition-colors"
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                    <div className="w-16 text-right font-black text-xs text-[#00a4f4]">
                      {formatCurrency(item.quantity * item.unitPrice, currency)}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Summary & Checkout Button */}
          <div className="p-4 border-t border-slate-200 bg-white shrink-0 space-y-2">
            <div className="space-y-1.5 text-xs text-slate-500">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span className="font-bold text-slate-800">
                  {formatCurrency(subtotal, currency)}
                </span>
              </div>
              {enableTax && (
                <div className="flex justify-between">
                  <span>Pajak (PPN {taxRate}%)</span>
                  <span className="font-bold text-slate-800">
                    {formatCurrency(taxAmount, currency)}
                  </span>
                </div>
              )}
            </div>

            <div className="pt-2 border-t border-slate-200 flex items-center justify-between">
              <span className="text-xs font-bold text-slate-600 uppercase">Total Bayar</span>
              <span className="text-lg font-black text-slate-900 tracking-tight">
                {formatCurrency(finalTotal, currency)}
              </span>
            </div>

            <button
              onClick={openCheckout}
              disabled={cart.length === 0}
              className="w-full mt-2 py-3 rounded-full bg-[#00a4f4] hover:bg-[#0095de] text-white font-extrabold text-sm shadow-md shadow-[#00a4f4]/25 transition-all flex items-center justify-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Bayar Sekarang ({formatCurrency(finalTotal, currency)})
            </button>
          </div>
        </div>
      </div>

      {/* Floating Bottom Cart Bar for Mobile & Tablet */}
      {cart.length > 0 && !isMobileCartOpen && (
        <div className="lg:hidden fixed bottom-3 left-3 right-3 z-30">
          <button
            onClick={() => setIsMobileCartOpen(true)}
            className="w-full bg-[#00a4f4] hover:bg-[#0095de] text-white p-3.5 rounded-2xl shadow-xl shadow-[#00a4f4]/35 flex items-center justify-between font-bold text-xs cursor-pointer"
          >
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-xl bg-white/20 flex items-center justify-center">
                <ShoppingCart className="w-4 h-4" />
              </div>
              <span>{cart.reduce((a, b) => a + b.quantity, 0)} Item di Keranjang</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="font-black text-sm">{formatCurrency(finalTotal, currency)}</span>
              <span className="bg-white/25 px-2.5 py-1 rounded-lg text-[11px] flex items-center gap-1 font-extrabold">
                Bayar &rarr;
              </span>
            </div>
          </button>
        </div>
      )}

      {/* Payment Modal */}
      {isPayModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-3xl w-full max-w-md p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-bold text-base text-slate-900">Pembayaran Kasir</h3>
              <button
                onClick={() => setIsPayModalOpen(false)}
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

            <div className="text-center p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
              <div className="text-xs text-slate-500 font-semibold">Total Tagihan</div>
              <div className="text-2xl font-black text-slate-900 mt-0.5">
                {formatCurrency(finalTotal, currency)}
              </div>
            </div>

            {/* Payment Method Selector */}
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setPaymentMethod(PaymentMethod.CASH)}
                className={`p-3 rounded-2xl border text-center transition-all ${
                  paymentMethod === PaymentMethod.CASH
                    ? "bg-sky-50 border-[#00a4f4] text-[#00a4f4] font-bold"
                    : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
                }`}
              >
                <Banknote className="w-5 h-5 mx-auto mb-1" />
                <div className="text-xs">Tunai</div>
              </button>

              <button
                type="button"
                onClick={() => setPaymentMethod(PaymentMethod.QRIS)}
                className={`p-3 rounded-2xl border text-center transition-all ${
                  paymentMethod === PaymentMethod.QRIS
                    ? "bg-sky-50 border-[#00a4f4] text-[#00a4f4] font-bold"
                    : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
                }`}
              >
                <QrCode className="w-5 h-5 mx-auto mb-1" />
                <div className="text-xs">QRIS</div>
              </button>

              <button
                type="button"
                onClick={() => setPaymentMethod(PaymentMethod.TRANSFER)}
                className={`p-3 rounded-2xl border text-center transition-all ${
                  paymentMethod === PaymentMethod.TRANSFER
                    ? "bg-sky-50 border-[#00a4f4] text-[#00a4f4] font-bold"
                    : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
                }`}
              >
                <CreditCard className="w-5 h-5 mx-auto mb-1" />
                <div className="text-xs">Transfer</div>
              </button>
            </div>

            {/* Cash Input & Quick Buttons if CASH */}
            {paymentMethod === PaymentMethod.CASH && (
              <div className="space-y-3 pt-1">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    Uang Diterima (Rp)
                  </label>
                  <input
                    type="number"
                    value={cashGiven || ""}
                    onChange={(e) => setCashGiven(Number(e.target.value))}
                    className="w-full bg-slate-50 border border-slate-300 rounded-full px-4 py-2 text-base font-bold text-slate-900 focus:outline-none focus:border-[#00a4f4] focus:ring-2 focus:ring-[#00a4f4]/20"
                  />
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {quickCashPresets.map((val) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => setCashGiven(val)}
                      className="px-3 py-1 rounded-full bg-slate-100 hover:bg-slate-200 text-xs text-slate-700 font-semibold transition-colors"
                    >
                      {val === finalTotal ? "Uang Pas" : formatCurrency(val, currency)}
                    </button>
                  ))}
                </div>

                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex justify-between text-xs font-semibold">
                  <span className="text-slate-500">Kembalian:</span>
                  <span className="text-emerald-600 font-black text-sm">
                    {formatCurrency(change, currency)}
                  </span>
                </div>
              </div>
            )}

            <button
              onClick={handleCheckout}
              disabled={isProcessing}
              className="w-full py-3.5 rounded-full bg-[#00a4f4] hover:bg-[#0095de] text-white font-bold text-sm shadow-md shadow-[#00a4f4]/25 transition-all flex items-center justify-center gap-2 disabled:opacity-50 mt-2"
            >
              {isProcessing ? "Menyimpan Transaksi..." : "Selesaikan Pembayaran"}
            </button>
          </div>
        </div>
      )}

      {/* Success Receipt Modal & Printable Thermal Slip */}
      {receiptData && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-3xl w-full max-w-md p-6 shadow-2xl text-center space-y-4">
            <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
              <CheckCircle className="w-6 h-6" />
            </div>

            <div>
              <h3 className="font-extrabold text-lg text-slate-900">Transaksi Berhasil!</h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Invoice: <strong className="text-slate-800">{receiptData.invoiceNumber}</strong>
              </p>
            </div>

            {/* Receipt Summary Cards */}
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-left space-y-2.5 text-xs max-h-56 overflow-y-auto">
              <div className="text-[11px] text-slate-400 border-b border-slate-200 pb-1.5 flex justify-between">
                <span>{receiptData.date}</span>
                <span>{receiptData.customerName}</span>
              </div>

              <div className="space-y-1.5 py-1">
                {receiptData.items.map((item, idx) => (
                  <div key={idx} className="flex justify-between text-slate-700">
                    <div>
                      <span className="font-semibold">{item.name}</span>
                      <span className="text-slate-400 text-[10px] ml-1">x{item.quantity}</span>
                    </div>
                    <span className="font-bold">
                      {formatCurrency(item.quantity * item.unitPrice, currency)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="border-t border-slate-200 pt-2 space-y-1">
                <div className="flex justify-between text-slate-500">
                  <span>Subtotal:</span>
                  <span>{formatCurrency(receiptData.subtotal, currency)}</span>
                </div>
                {receiptData.discount > 0 && (
                  <div className="flex justify-between text-rose-500">
                    <span>Diskon:</span>
                    <span>-{formatCurrency(receiptData.discount, currency)}</span>
                  </div>
                )}
                {receiptData.tax > 0 && (
                  <div className="flex justify-between text-slate-500">
                    <span>Pajak ({taxRate}%):</span>
                    <span>+{formatCurrency(receiptData.tax, currency)}</span>
                  </div>
                )}
                <div className="flex justify-between font-black text-slate-900 text-sm pt-1 border-t border-dashed border-slate-300">
                  <span>Total:</span>
                  <span>{formatCurrency(receiptData.total, currency)}</span>
                </div>
                <div className="flex justify-between text-slate-600 pt-0.5">
                  <span>Bayar ({receiptData.paymentMethod}):</span>
                  <span>{formatCurrency(receiptData.cashGiven, currency)}</span>
                </div>
                <div className="flex justify-between text-emerald-600 font-bold">
                  <span>Kembalian:</span>
                  <span>{formatCurrency(receiptData.change, currency)}</span>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-2">
              <button
                onClick={() => window.print()}
                className="flex-1 py-2.5 rounded-full border border-slate-300 hover:bg-slate-100 text-slate-700 font-bold text-xs flex items-center justify-center gap-1.5 transition-colors shadow-2xs"
              >
                <Printer className="w-4 h-4" /> Cetak Struk (58/80mm)
              </button>
              <button
                onClick={() => setReceiptData(null)}
                className="flex-1 py-2.5 rounded-full bg-[#00a4f4] hover:bg-[#0095de] text-white font-bold text-xs transition-colors shadow-md shadow-[#00a4f4]/25"
              >
                Transaksi Baru
              </button>
            </div>
          </div>

          {/* Hidden Thermal Receipt for Print CSS */}
          <div id="thermal-receipt" className="hidden font-mono text-[11px] leading-tight text-black p-2 bg-white max-w-[80mm]">
            <div className="text-center font-bold text-sm mb-1">{businessName}</div>
            <div className="text-center text-[10px] text-gray-600 mb-2">Sistem Kasir Toko&Retail</div>
            <div className="border-b border-black border-dashed mb-2 pb-1">
              <div>No: {receiptData.invoiceNumber}</div>
              <div>Tgl: {receiptData.date}</div>
              <div>Plg: {receiptData.customerName}</div>
            </div>
            <div className="border-b border-black border-dashed mb-2 pb-2 space-y-1">
              {receiptData.items.map((item, idx) => (
                <div key={idx}>
                  <div className="font-semibold truncate">{item.name}</div>
                  <div className="flex justify-between text-[10px]">
                    <span>{item.quantity} x {formatCurrency(item.unitPrice, currency)}</span>
                    <span>{formatCurrency(item.quantity * item.unitPrice, currency)}</span>
                  </div>
                </div>
              ))}
            </div>
            <div className="space-y-1 text-right mb-2 pb-2 border-b border-black border-dashed">
              <div className="flex justify-between">
                <span>Subtotal:</span>
                <span>{formatCurrency(receiptData.subtotal, currency)}</span>
              </div>
              {receiptData.discount > 0 && (
                <div className="flex justify-between">
                  <span>Diskon:</span>
                  <span>-{formatCurrency(receiptData.discount, currency)}</span>
                </div>
              )}
              {receiptData.tax > 0 && (
                <div className="flex justify-between">
                  <span>PPN:</span>
                  <span>+{formatCurrency(receiptData.tax, currency)}</span>
                </div>
              )}
              <div className="flex justify-between font-bold text-xs pt-1 border-t border-black border-dotted">
                <span>TOTAL:</span>
                <span>{formatCurrency(receiptData.total, currency)}</span>
              </div>
              <div className="flex justify-between">
                <span>{receiptData.paymentMethod}:</span>
                <span>{formatCurrency(receiptData.cashGiven, currency)}</span>
              </div>
              <div className="flex justify-between font-bold">
                <span>Kembali:</span>
                <span>{formatCurrency(receiptData.change, currency)}</span>
              </div>
            </div>
            <div className="text-center text-[10px] space-y-0.5 mt-2">
              <div>*** TERIMA KASIH ***</div>
              <div>Barang yang dibeli tidak dapat ditukar</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
