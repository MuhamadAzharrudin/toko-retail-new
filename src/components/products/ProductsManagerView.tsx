"use client";

import { useState, useMemo } from "react";
import { formatCurrency } from "@/src/lib/utils";
import {
  createProductAction,
  updateProductAction,
  createCategoryAction,
  deleteProductAction,
} from "@/src/actions/products";
import {
  Package,
  Plus,
  Search,
  Tag,
  AlertTriangle,
  Trash2,
  Edit2,
  X,
  Loader2,
  Check,
  AlertCircle,
  TrendingUp,
  Upload,
  ImageIcon,
  Sparkles,
} from "lucide-react";

interface Category {
  id: string;
  name: string;
  color: string | null;
}

interface ProductItem {
  id: string;
  name: string;
  sku: string;
  barcode: string | null;
  image?: string | null;
  buyPrice: number;
  sellPrice: number;
  unit: string;
  minStockAlert: number;
  category: { id: string; name: string } | null;
  totalStock: number;
}

const PRESET_PRODUCT_IMAGES = [
  { label: "Minyak Bimoli", url: "/uploads/products/minyak-goreng.svg" },
  { label: "Beras Ramos", url: "/uploads/products/beras-ramos.svg" },
  { label: "Le Minerale", url: "/uploads/products/le-minerale.svg" },
  { label: "Chitato", url: "/uploads/products/chitato.svg" },
  { label: "Indomie", url: "/uploads/products/indomie-goreng.svg" },
  { label: "Kopi Kapal Api", url: "/uploads/products/kopi-kapal-api.svg" },
  { label: "Ultra Milk", url: "/uploads/products/susu-ultra.svg" },
  { label: "Telur Ayam", url: "/uploads/products/telur-ayam.svg" },
];

interface ProductsManagerViewProps {
  products: ProductItem[];
  categories: Category[];
  currency: string;
  lowStockThreshold: number;
}

export default function ProductsManagerView({
  products,
  categories,
  currency,
  lowStockThreshold,
}: ProductsManagerViewProps) {
  const [search, setSearch] = useState("");
  const [selectedCat, setSelectedCat] = useState("ALL");

  // Modals state
  const [isAddProductOpen, setIsAddProductOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<ProductItem | null>(null);
  const [editBuyPrice, setEditBuyPrice] = useState<number>(0);
  const [editSellPrice, setEditSellPrice] = useState<number>(0);
  const [isAddCatOpen, setIsAddCatOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Image states for New Product
  const [addImgPreview, setAddImgPreview] = useState<string | null>(null);
  const [addImgPreset, setAddImgPreset] = useState<string | null>(null);

  // Image states for Editing Product
  const [editImgPreview, setEditImgPreview] = useState<string | null>(null);
  const [editImgPreset, setEditImgPreset] = useState<string | null>(null);
  const [editRemoveImg, setEditRemoveImg] = useState<boolean>(false);

  // Form states for new product
  const [buyPrice, setBuyPrice] = useState<number>(0);
  const [sellPrice, setSellPrice] = useState<number>(0);

  // Margin calculation
  const margin = sellPrice - buyPrice;
  const marginPct = buyPrice > 0 ? ((margin / buyPrice) * 100).toFixed(1) : 0;

  const editMargin = editSellPrice - editBuyPrice;
  const editMarginPct = editBuyPrice > 0 ? ((editMargin / editBuyPrice) * 100).toFixed(1) : 0;

  // Filtered products
  const filtered = useMemo(() => {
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

  const handleCreateProduct = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg(null);

    const formData = new FormData(e.currentTarget);
    if (addImgPreset && !addImgPreview) {
      formData.append("imageUrl", addImgPreset);
    }
    const res = await createProductAction(formData);
    setLoading(false);

    if (res.success) {
      setIsAddProductOpen(false);
      setAddImgPreview(null);
      setAddImgPreset(null);
      setBuyPrice(0);
      setSellPrice(0);
    } else {
      setErrorMsg(res.error || "Gagal menyimpan produk.");
    }
  };

  const handleCreateCategory = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg(null);

    const formData = new FormData(e.currentTarget);
    const res = await createCategoryAction(formData);
    setLoading(false);

    if (res.success) {
      setIsAddCatOpen(false);
    } else {
      setErrorMsg(res.error || "Gagal menyimpan kategori.");
    }
  };

  const handleUpdateProduct = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!editingProduct) return;
    setLoading(true);
    setErrorMsg(null);

    const formData = new FormData(e.currentTarget);
    formData.append("id", editingProduct.id);
    if (editRemoveImg) {
      formData.append("removeImage", "true");
    } else if (editImgPreset && !editImgPreview) {
      formData.append("imageUrl", editImgPreset);
    }
    const res = await updateProductAction(formData);
    setLoading(false);

    if (res.success) {
      setEditingProduct(null);
      setEditImgPreview(null);
      setEditImgPreset(null);
      setEditRemoveImg(false);
    } else {
      setErrorMsg(res.error || "Gagal mengupdate produk.");
    }
  };

  const handleDelete = async (productId: string, name: string) => {
    if (!confirm(`Hapus produk "${name}"?`)) return;
    await deleteProductAction(productId);
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Top Header & Action Buttons */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-black text-slate-900 tracking-tight">
            Katalog Produk & Inventori
          </h1>
          <p className="text-xs text-slate-500">
            Daftar seluruh SKU, harga jual, harga modal, dan posisi stok barang.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              setErrorMsg(null);
              setIsAddCatOpen(true);
            }}
            className="px-4 py-2 rounded-full border border-slate-300 hover:bg-slate-100 text-slate-700 text-xs font-bold transition-all flex items-center gap-1.5 shadow-2xs"
          >
            <Tag className="w-3.5 h-3.5" /> Tambah Kategori
          </button>
          <button
            onClick={() => {
              setErrorMsg(null);
              setIsAddProductOpen(true);
            }}
            className="px-4 py-2 rounded-full bg-[#00a4f4] hover:bg-[#0095de] text-white text-xs font-bold shadow-md shadow-[#00a4f4]/25 transition-all flex items-center gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" /> Tambah Produk Baru
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-2xs flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari produk berdasarkan nama, SKU, atau barcode..."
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
            Semua ({products.length})
          </button>
          {categories.map((c) => (
            <button
              key={c.id}
              onClick={() => setSelectedCat(c.id)}
              className={`px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap transition-all ${
                selectedCat === c.id
                  ? "bg-[#00a4f4] text-white shadow-2xs"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              {c.name}
            </button>
          ))}
        </div>
      </div>

      {/* Product Table */}
      <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-2xs">
        {filtered.length === 0 ? (
          <div className="py-12 text-center text-slate-400 text-xs">
            Tidak ada produk yang cocok dengan pencarian Anda.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider text-[10px]">
                  <th className="py-3 px-3">Produk / SKU</th>
                  <th className="py-3 px-3">Kategori</th>
                  <th className="py-3 px-3">Harga Beli</th>
                  <th className="py-3 px-3">Harga Jual</th>
                  <th className="py-3 px-3">Margin Laba</th>
                  <th className="py-3 px-3">Total Stok</th>
                  <th className="py-3 px-3">Status</th>
                  <th className="py-3 px-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((p) => {
                  const marginAmt = p.sellPrice - p.buyPrice;
                  const pct = p.buyPrice > 0 ? ((marginAmt / p.buyPrice) * 100).toFixed(1) : 0;
                  const isLow = p.totalStock <= lowStockThreshold;

                  return (
                    <tr key={p.id} className="hover:bg-slate-50 transition-colors">
                      <td className="py-3 px-3">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl bg-slate-100 border border-slate-200 overflow-hidden shrink-0 flex items-center justify-center">
                            {p.image ? (
                              <img src={p.image} alt={p.name} className="w-full h-full object-cover" />
                            ) : (
                              <Package className="w-5 h-5 text-slate-400" />
                            )}
                          </div>
                          <div>
                            <div className="font-bold text-slate-900">{p.name}</div>
                            <div className="text-[11px] font-mono text-slate-400">
                              {p.sku} {p.barcode ? `• ${p.barcode}` : ""}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-3">
                        {p.category ? (
                          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-slate-100 text-slate-700">
                            {p.category.name}
                          </span>
                        ) : (
                          <span className="text-slate-400">-</span>
                        )}
                      </td>
                      <td className="py-3 px-3 text-slate-600">
                        {formatCurrency(p.buyPrice, currency)}
                      </td>
                      <td className="py-3 px-3 font-bold text-slate-900">
                        {formatCurrency(p.sellPrice, currency)}
                      </td>
                      <td className="py-3 px-3">
                        <span className="text-emerald-600 font-bold">+{pct}%</span>
                      </td>
                      <td className="py-3 px-3">
                        <span className={`font-black ${isLow ? "text-amber-600" : "text-slate-900"}`}>
                          {p.totalStock} {p.unit}
                        </span>
                      </td>
                      <td className="py-3 px-3">
                        {isLow ? (
                          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200 flex items-center gap-1 w-fit">
                            <AlertTriangle className="w-3 h-3" /> Menipis
                          </span>
                        ) : (
                          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                            Aman
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-3 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            onClick={() => {
                              setErrorMsg(null);
                              setEditingProduct(p);
                              setEditBuyPrice(p.buyPrice);
                              setEditSellPrice(p.sellPrice);
                              setEditImgPreview(p.image || null);
                              setEditImgPreset(null);
                              setEditRemoveImg(false);
                            }}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-[#00a4f4] hover:bg-sky-50 transition-colors"
                            title="Edit Produk"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(p.id, p.name)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                            title="Hapus Produk"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal Tambah Produk Baru */}
      {isAddProductOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-3xl w-full max-w-lg p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-extrabold text-base text-slate-900">Tambah Produk Baru</h3>
              <button
                onClick={() => {
                  setIsAddProductOpen(false);
                  setAddImgPreview(null);
                  setAddImgPreset(null);
                }}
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

            <form onSubmit={handleCreateProduct} className="space-y-3.5">
              {/* Upload Foto Produk */}
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/90 space-y-2.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                    <ImageIcon className="w-3.5 h-3.5 text-[#00a4f4]" />
                    Foto Produk (Tampil Jelas di Kasir POS)
                  </label>
                  {(addImgPreview || addImgPreset) && (
                    <button
                      type="button"
                      onClick={() => {
                        setAddImgPreview(null);
                        setAddImgPreset(null);
                      }}
                      className="text-[10px] text-rose-500 hover:underline font-bold"
                    >
                      Hapus Foto
                    </button>
                  )}
                </div>

                <div className="flex gap-3 items-start">
                  <div className="w-20 h-20 rounded-2xl border-2 border-dashed border-slate-300 bg-white flex items-center justify-center shrink-0 overflow-hidden relative shadow-2xs">
                    {addImgPreview || addImgPreset ? (
                      <img
                        src={addImgPreview || addImgPreset || ""}
                        alt="Preview"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="text-center p-2 text-slate-400">
                        <ImageIcon className="w-6 h-6 mx-auto mb-0.5 opacity-60 text-slate-400" />
                        <span className="text-[9px] block font-medium leading-tight">Belum Ada</span>
                      </div>
                    )}
                  </div>

                  <div className="flex-1 space-y-2">
                    <label className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-100 text-slate-700 text-xs font-bold transition-all shadow-2xs">
                      <Upload className="w-3.5 h-3.5 text-[#00a4f4]" />
                      <span>Pilih Foto dari Perangkat</span>
                      <input
                        type="file"
                        name="imageFile"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            setAddImgPreview(URL.createObjectURL(file));
                            setAddImgPreset(null);
                          }
                        }}
                      />
                    </label>

                    <div>
                      <div className="text-[10px] font-bold text-slate-400 mb-1 flex items-center gap-1">
                        <Sparkles className="w-3 h-3 text-amber-500" /> Atau pilih contoh cepat (1-klik):
                      </div>
                      <div className="flex flex-wrap gap-1">
                        {PRESET_PRODUCT_IMAGES.map((preset, idx) => (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => {
                              setAddImgPreset(preset.url);
                              setAddImgPreview(null);
                            }}
                            className={`px-2 py-0.5 rounded-lg text-[10px] font-bold transition-all ${
                              addImgPreset === preset.url
                                ? "bg-[#00a4f4] text-white shadow-2xs"
                                : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-100"
                            }`}
                          >
                            {preset.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">
                  Nama Produk <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  name="name"
                  required
                  placeholder="Contoh: Kopi Susu Aren 250ml"
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2 text-xs text-slate-900 focus:outline-none focus:border-[#00a4f4]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    Kategori Produk
                  </label>
                  <select
                    name="categoryId"
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-[#00a4f4]"
                  >
                    <option value="">Tanpa Kategori</option>
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    Satuan / Unit
                  </label>
                  <input
                    type="text"
                    name="unit"
                    defaultValue="pcs"
                    placeholder="pcs, botol, kg, pack"
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2 text-xs text-slate-900 focus:outline-none focus:border-[#00a4f4]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    Kode SKU (Opsional)
                  </label>
                  <input
                    type="text"
                    name="sku"
                    placeholder="Otomatis jika kosong"
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2 text-xs text-slate-900 focus:outline-none focus:border-[#00a4f4]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    Kode Barcode (Opsional)
                  </label>
                  <input
                    type="text"
                    name="barcode"
                    placeholder="Scan atau input barcode"
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2 text-xs text-slate-900 focus:outline-none focus:border-[#00a4f4]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    Harga Beli / Modal (Rp)
                  </label>
                  <input
                    type="number"
                    name="buyPrice"
                    value={buyPrice || ""}
                    onChange={(e) => setBuyPrice(Number(e.target.value))}
                    placeholder="0"
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2 text-xs text-slate-900 focus:outline-none focus:border-[#00a4f4]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    Harga Jual Kasir (Rp) <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="number"
                    name="sellPrice"
                    required
                    value={sellPrice || ""}
                    onChange={(e) => setSellPrice(Number(e.target.value))}
                    placeholder="0"
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2 text-xs text-slate-900 font-bold focus:outline-none focus:border-[#00a4f4]"
                  />
                </div>
              </div>

              {/* Live Profit Margin Indicator */}
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between text-xs">
                <span className="text-slate-600">Estimasi Laba per Pcs:</span>
                <div className="flex items-center gap-2">
                  <span className="font-bold text-slate-900">
                    {formatCurrency(margin > 0 ? margin : 0, currency)}
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-extrabold text-[10px] border border-emerald-200">
                    +{marginPct}%
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    Jumlah Stok Awal
                  </label>
                  <input
                    type="number"
                    name="initialStock"
                    defaultValue="10"
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2 text-xs text-slate-900 focus:outline-none focus:border-[#00a4f4]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    Batas Alert Stok Menipis
                  </label>
                  <input
                    type="number"
                    name="minStockAlert"
                    defaultValue="5"
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2 text-xs text-slate-900 focus:outline-none focus:border-[#00a4f4]"
                  />
                </div>
              </div>

              <div className="pt-2 flex gap-2">
                <button
                  type="button"
                  onClick={() => setIsAddProductOpen(false)}
                  className="px-5 py-2.5 rounded-full border border-slate-300 hover:bg-slate-100 text-slate-700 font-bold text-xs"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 py-2.5 rounded-full bg-[#00a4f4] hover:bg-[#0095de] text-white font-bold text-xs shadow-md shadow-[#00a4f4]/25 transition-all flex items-center justify-center gap-1.5 disabled:opacity-50"
                >
                  {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Simpan Produk"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Edit Produk */}
      {editingProduct && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-3xl w-full max-w-lg p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-extrabold text-base text-slate-900">Edit Produk</h3>
              <button
                onClick={() => setEditingProduct(null)}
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

            <form onSubmit={handleUpdateProduct} className="space-y-3.5">
              {/* Upload / Edit Foto Produk */}
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/90 space-y-2.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                    <ImageIcon className="w-3.5 h-3.5 text-[#00a4f4]" />
                    Foto Produk (Tampil Jelas di Kasir POS)
                  </label>
                  {(editImgPreview || editImgPreset) && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditImgPreview(null);
                        setEditImgPreset(null);
                        setEditRemoveImg(true);
                      }}
                      className="text-[10px] text-rose-500 hover:underline font-bold"
                    >
                      Hapus Foto
                    </button>
                  )}
                </div>

                <div className="flex gap-3 items-start">
                  <div className="w-20 h-20 rounded-2xl border-2 border-dashed border-slate-300 bg-white flex items-center justify-center shrink-0 overflow-hidden relative shadow-2xs">
                    {!editRemoveImg && (editImgPreview || editImgPreset) ? (
                      <img
                        src={editImgPreview || editImgPreset || ""}
                        alt="Preview"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="text-center p-2 text-slate-400">
                        <ImageIcon className="w-6 h-6 mx-auto mb-0.5 opacity-60 text-slate-400" />
                        <span className="text-[9px] block font-medium leading-tight">Belum Ada</span>
                      </div>
                    )}
                  </div>

                  <div className="flex-1 space-y-2">
                    <label className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-100 text-slate-700 text-xs font-bold transition-all shadow-2xs">
                      <Upload className="w-3.5 h-3.5 text-[#00a4f4]" />
                      <span>Ganti Foto dari Perangkat</span>
                      <input
                        type="file"
                        name="imageFile"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            setEditImgPreview(URL.createObjectURL(file));
                            setEditImgPreset(null);
                            setEditRemoveImg(false);
                          }
                        }}
                      />
                    </label>

                    <div>
                      <div className="text-[10px] font-bold text-slate-400 mb-1 flex items-center gap-1">
                        <Sparkles className="w-3 h-3 text-amber-500" /> Atau ganti contoh cepat (1-klik):
                      </div>
                      <div className="flex flex-wrap gap-1">
                        {PRESET_PRODUCT_IMAGES.map((preset, idx) => (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => {
                              setEditImgPreset(preset.url);
                              setEditImgPreview(null);
                              setEditRemoveImg(false);
                            }}
                            className={`px-2 py-0.5 rounded-lg text-[10px] font-bold transition-all ${
                              editImgPreset === preset.url
                                ? "bg-[#00a4f4] text-white shadow-2xs"
                                : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-100"
                            }`}
                          >
                            {preset.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">
                  Nama Produk <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  name="name"
                  required
                  defaultValue={editingProduct.name}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2 text-xs text-slate-900 focus:outline-none focus:border-[#00a4f4]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    Kategori Produk
                  </label>
                  <select
                    name="categoryId"
                    defaultValue={editingProduct.category?.id || ""}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-[#00a4f4]"
                  >
                    <option value="">Tanpa Kategori</option>
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    Satuan / Unit
                  </label>
                  <input
                    type="text"
                    name="unit"
                    defaultValue={editingProduct.unit}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2 text-xs text-slate-900 focus:outline-none focus:border-[#00a4f4]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    Kode SKU
                  </label>
                  <input
                    type="text"
                    name="sku"
                    defaultValue={editingProduct.sku}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2 text-xs text-slate-900 focus:outline-none focus:border-[#00a4f4]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    Kode Barcode
                  </label>
                  <input
                    type="text"
                    name="barcode"
                    defaultValue={editingProduct.barcode || ""}
                    placeholder="Scan atau input barcode"
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2 text-xs text-slate-900 focus:outline-none focus:border-[#00a4f4]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    Harga Beli / Modal (Rp)
                  </label>
                  <input
                    type="number"
                    name="buyPrice"
                    value={editBuyPrice || ""}
                    onChange={(e) => setEditBuyPrice(Number(e.target.value))}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2 text-xs text-slate-900 focus:outline-none focus:border-[#00a4f4]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    Harga Jual Kasir (Rp) <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="number"
                    name="sellPrice"
                    required
                    value={editSellPrice || ""}
                    onChange={(e) => setEditSellPrice(Number(e.target.value))}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2 text-xs text-slate-900 font-bold focus:outline-none focus:border-[#00a4f4]"
                  />
                </div>
              </div>

              {/* Live Profit Margin Indicator for Edit */}
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between text-xs">
                <span className="text-slate-600">Estimasi Laba per Pcs:</span>
                <div className="flex items-center gap-2">
                  <span className="font-bold text-slate-900">
                    {formatCurrency(editMargin > 0 ? editMargin : 0, currency)}
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-extrabold text-[10px] border border-emerald-200">
                    +{editMarginPct}%
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    Sesuaikan Posisi Stok (Unit)
                  </label>
                  <input
                    type="number"
                    name="stockAdjust"
                    defaultValue={editingProduct.totalStock}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2 text-xs text-slate-900 focus:outline-none focus:border-[#00a4f4]"
                  />
                  <p className="text-[10px] text-slate-400 mt-0.5">Ubah angka jika ada selisih stok</p>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    Batas Alert Stok Menipis
                  </label>
                  <input
                    type="number"
                    name="minStockAlert"
                    defaultValue={editingProduct.minStockAlert}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2 text-xs text-slate-900 focus:outline-none focus:border-[#00a4f4]"
                  />
                </div>
              </div>

              <div className="pt-2 flex gap-2">
                <button
                  type="button"
                  onClick={() => setEditingProduct(null)}
                  className="px-5 py-2.5 rounded-full border border-slate-300 hover:bg-slate-100 text-slate-700 font-bold text-xs"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 py-2.5 rounded-full bg-[#00a4f4] hover:bg-[#0095de] text-white font-bold text-xs shadow-md shadow-[#00a4f4]/25 transition-all flex items-center justify-center gap-1.5 disabled:opacity-50"
                >
                  {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Perbarui Produk"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Tambah Kategori */}
      {isAddCatOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-3xl w-full max-w-sm p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-extrabold text-base text-slate-900">Tambah Kategori Baru</h3>
              <button
                onClick={() => setIsAddCatOpen(false)}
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

            <form onSubmit={handleCreateCategory} className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">
                  Nama Kategori
                </label>
                <input
                  type="text"
                  name="name"
                  required
                  placeholder="Contoh: Snack & Minuman"
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2 text-xs text-slate-900 focus:outline-none focus:border-[#00a4f4]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">
                  Warna Label
                </label>
                <input
                  type="color"
                  name="color"
                  defaultValue="#00a4f4"
                  className="w-full h-10 rounded-xl border border-slate-300 p-1 cursor-pointer bg-white"
                />
              </div>

              <div className="pt-2 flex gap-2">
                <button
                  type="button"
                  onClick={() => setIsAddCatOpen(false)}
                  className="px-5 py-2 rounded-full border border-slate-300 hover:bg-slate-100 text-slate-700 font-bold text-xs"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 py-2 rounded-full bg-[#00a4f4] hover:bg-[#0095de] text-white font-bold text-xs shadow-md shadow-[#00a4f4]/25 transition-all flex items-center justify-center gap-1.5 disabled:opacity-50"
                >
                  {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Simpan Kategori"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
