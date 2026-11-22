"use client";

import { useState } from "react";
import {
  BookOpen,
  LayoutDashboard,
  ShoppingCart,
  Receipt,
  Tags,
  Package,
  Truck,
  PackagePlus,
  PackageMinus,
  BarChart3,
  FileText,
  Settings,
  ChevronRight,
  Info,
  CheckCircle,
  Lightbulb,
  Store,
  Building2,
  Printer,
  Users,
  Wallet,
  Barcode,
  Layers,
  ArrowRightLeft,
  RotateCcw,
  Sparkles,
  Camera,
  ShieldAlert,
} from "lucide-react";

interface GuideSection {
  id: string;
  title: string;
  category: string;
  icon: any;
  summary: string;
  steps: { title: string; desc: string }[];
  tips: string;
}

// 1. PANDUAN MURNI UNTUK TOKO (UMKM / WARUNG / KELONTONG)
const TOKO_GUIDE_SECTIONS: GuideSection[] = [
  {
    id: "toko-fondasi",
    title: "1. Karakteristik & Alur Bisnis Toko (UMKM / Warung)",
    category: "FONDASI USAHA",
    icon: Store,
    summary:
      "Memahami alur kerja yang serba cepat, praktis, dan ramah pelanggan khas warung kelontong atau toko UMKM.",
    steps: [
      {
        title: "Operasional Ringkas & Tanpa PPN",
        desc: "Sistem Toko diatur bebas pajak (PPN 0%) sehingga harga barang murni sesuai harga banderol warung, tidak membingungkan pembeli warga sekitar.",
      },
      {
        title: "Satu Gudang Terpadu di Toko",
        desc: "Tidak memerlukan pemisahan gudang transit berbelit. Semua barang masuk langsung siap dijual di rak toko atau etalase kasir.",
      },
      {
        title: "Perputaran Kas Harian Cepat",
        desc: "Fokus utama warung adalah arus kas tunai harian yang cepat untuk diputar kembali kulakan ke agen grosir pada sore/pagi hari.",
      },
    ],
    tips: "Dalam mode Toko, Anda tidak perlu repot membuat Purchase Order atau transfer antar cabang. Cukup gunakan menu Stok Masuk & Kasir POS.",
  },
  {
    id: "toko-kasir",
    title: "2. Kasir POS Cepat & Tanpa Wajib Barcode",
    category: "PENJUALAN",
    icon: ShoppingCart,
    summary:
      "Cara melayani pembeli warung dengan kilat: pencarian visual berfoto, bayar tunai dengan hitung kembalian instan, QRIS, dan kasbon.",
    steps: [
      {
        title: "Pilih Barang dengan Foto Jelas atau Ketik 2 Huruf",
        desc: "Tidak semua barang warung punya barcode (seperti telur, kerupuk, atau gorengan). Cukup ketik namanya di kotak pencarian atau klik kartu produk berfoto di layar.",
      },
      {
        title: "Pembayaran Tunai & Hitung Kembalian Otomatis",
        desc: "Klik tombol nominal cepat (Rp 10.000, Rp 50.000, Rp 100.000) atau ketik uang yang diserahkan pembeli. Kasir langsung menghitung uang kembalian tanpa takut salah hitung.",
      },
      {
        title: "Dukungan QRIS Statis Meja Kasir",
        desc: "Jika pembeli ingin membayar nontunai, pilih metode 'QRIS' lalu mintalah pembeli memindai stiker QRIS di meja toko Anda.",
      },
      {
        title: "Cetak Struk Mini 58mm atau Nota Digital",
        desc: "Hubungkan kasir dengan printer thermal Bluetooth mini ukuran 58mm hemat kertas, atau tawarkan bukti transaksi langsung ke WhatsApp pelanggan.",
      },
    ],
    tips: "Gunakan tombol filter Kategori (Sembako, Minuman, Snack) di bagian atas kasir untuk mempercepat pencarian barang saat toko sedang ramai antrean.",
  },
  {
    id: "toko-produk-foto",
    title: "3. Upload Foto Produk & Pengelompokan Kategori",
    category: "KATALOG BARANG",
    icon: Camera,
    summary:
      "Menambahkan barang dagangan dengan foto produk yang tajam agar kasir dan pembeli mengenali kemasan secara visual.",
    steps: [
      {
        title: "Buka Menu Produk & Tambah Produk Baru",
        desc: "Klik tombol 'Tambah Produk Baru'. Anda dapat mengupload foto langsung dari kamera HP atau file gambar komputer.",
      },
      {
        title: "Gunakan Foto Contoh Cepat (1-Klik)",
        desc: "Jika belum sempat memotret produk, manfaatkan tombol preset cepat seperti Minyak Bimoli, Beras Ramos, Indomie, Le Minerale, Kopi, Telur, dan Susu Ultra.",
      },
      {
        title: "Hitung Margin Keuntungan Otomatis",
        desc: "Saat memasukkan Harga Beli (Modal) dan Harga Jual Kasir, sistem langsung menghitung persentase laba bersih dan nominal keuntungan per bungkus.",
      },
      {
        title: "Kelompokkan ke Kategori Toko",
        desc: "Masukkan produk ke kategori seperti Sembako, Minuman Dingin, Rokok, Cemilan/Snack, Sabun Cuci agar rapi saat melayani di kasir.",
      },
    ],
    tips: "Foto produk yang jelas di kasir POS meminimalkan kasir salah ambil varian kemasan yang mirip (misal minyak goreng 1L vs 2L).",
  },
  {
    id: "toko-restok-cepat",
    title: "4. Kulakan Barang Masuk (Restok Cepat)",
    category: "KULAKAN & STOK",
    icon: PackagePlus,
    summary:
      "Mencatat barang yang baru dibeli dari agen grosir langsung menambah stok toko tanpa dokumen berbelit.",
    steps: [
      {
        title: "Buka Menu 'Stok Masuk'",
        desc: "Klik tombol 'Catat Barang Masuk (+)' saat belanjaan kulakan dari agen grosir atau pasar tiba di warung.",
      },
      {
        title: "Pilih Produk & Jumlah Sak / Karton",
        desc: "Pilih nama produk dagangan, masukkan jumlah yang dibeli, dan perbarui harga modal beli jika agen sedang menaikkan/menurunkan harga.",
      },
      {
        title: "Pilih Pemasok / Distributor",
        desc: "Pilih agen grosir tempat Anda kulakan (misal PT Sumber Pangan atau CV Agen Sembako) sebagai catatan riwayat pengadaan.",
      },
      {
        title: "Simpan & Stok Langsung Bertambah",
        desc: "Klik Simpan. Stok barang di kasir POS seketika bertambah dan siap dijual saat itu juga.",
      },
    ],
    tips: "Jika harga kulakan naik, jangan lupa memperbarui harga jual kasir di menu Produk agar margin keuntungan warung Anda tetap aman.",
  },
  {
    id: "toko-barang-rusak",
    title: "5. Catat Barang Rusak, Basi, Expired & Prive Warung",
    category: "PENGENDALIAN HILANG",
    icon: PackageMinus,
    summary:
      "Mendokumentasikan kerupuk mlempem, mie remuk, telur pecah, atau barang yang diambil sendiri untuk konsumsi rumah tangga.",
    steps: [
      {
        title: "Buka Menu 'Barang Keluar'",
        desc: "Klik tombol 'Catat Barang Keluar (-)' untuk mengurangi stok tanpa melalui transaksi kasir.",
      },
      {
        title: "Pilih Produk & Alasan Pengurangan",
        desc: "Pilih alasan baku: 'Barang Rusak/Cacat', 'Kadaluarsa / Basi', 'Pemakaian Toko / Prive Pemilik', atau 'Selisih / Hilang'.",
      },
      {
        title: "Pembedaan Prive Pemilik",
        desc: "Keluarga pemilik warung yang mengambil sabun atau beras untuk dapur rumah harus dicatat sebagai 'Prive' agar kas dan inventori warung tidak tekor.",
      },
    ],
    tips: "Catat barang rusak sesegera mungkin agar sistem tidak menganggap barang tersebut masih tersedia dan memunculkannya ke pembeli di kasir.",
  },
  {
    id: "toko-supplier-wa",
    title: "6. Kontak Supplier Grosir & Chat WhatsApp 1-Klik",
    category: "HUBUNGAN DISTRIBUTOR",
    icon: Truck,
    summary:
      "Menyimpan kontak sales/agen distributor dan memesan ulang barang yang habis hanya dengan 1 klik via WhatsApp.",
    steps: [
      {
        title: "Kelola Daftar Supplier di Menu 'Supplier'",
        desc: "Catat nama sales distributor sembako, minuman, snack, dan nomor telepon WhatsApp mereka.",
      },
      {
        title: "Gunakan Tombol 'Chat WhatsApp'",
        desc: "Saat barang menipis, klik icon hijau WhatsApp di samping nama supplier untuk langsung membuka chat WhatsApp pemesanan kulakan tanpa simpan nomor manual.",
      },
    ],
    tips: "Simpan nama sales distributor lengkap dengan jadwal hari kunjungan mereka (misal: 'Pak Joko Sales Indofood - Hari Selasa').",
  },
  {
    id: "toko-kasbon",
    title: "7. Buku Kasbon Tetangga & Pelunasan Piutang",
    category: "HUTANG & PIUTANG",
    icon: Users,
    summary:
      "Mencatat belanja tempo tetangga pelanggan tetap dan penagihan kasbon secara kekeluargaan.",
    steps: [
      {
        title: "Daftarkan Nama Pelanggan",
        desc: "Di menu Pelanggan, daftarkan tetangga atau pelanggan langganan lengkap dengan nomor HP aktif.",
      },
      {
        title: "Pilih Metode 'Kasbon / Tempo' di Kasir POS",
        desc: "Saat pembeli ingin ngutang belanjaan, pilih nama pelanggan di kasir lalu klik metode 'Kasbon'. Transaksi selesai dan masuk ke daftar piutang aktif.",
      },
      {
        title: "Pelunasan Kasbon",
        desc: "Saat pelanggan datang membayar kasbon, buka menu Pelanggan lalu klik 'Pelunasan Kasbon'. Catat nominal bayar lunas atau cicil.",
      },
    ],
    tips: "Gunakan tombol WhatsApp di menu Pelanggan untuk mengirim rincian belanja kasbon yang belum lunas dengan bahasa yang sopan dan santun.",
  },
  {
    id: "toko-printer",
    title: "8. Struk Mini Thermal 58mm Bluetooth Hemat Kertas",
    category: "PENGATURAN STRUK",
    icon: Printer,
    summary:
      "Pengaturan printer struk thermal kecil portabel yang murah, hemat ruang meja kasir, dan tidak boros kertas.",
    steps: [
      {
        title: "Pilih Ukuran Kertas '58mm' di Pengaturan",
        desc: "Buka menu Pengaturan Bisnis $\rightarrow$ Pada Ukuran Kertas Struk, pilih '58mm (Printer Kasir Mini / Bluetooth)'.",
      },
      {
        title: "Atur Nama Toko & Salam Penutup",
        desc: "Tuliskan nama toko, alamat warung, dan kata penutup ramah seperti 'Matur Nuwun / Terima Kasih Telah Berbelanja di Warung Kami'.",
      },
      {
        title: "Live Preview Struk Mini",
        desc: "Periksa simulasi struk 58mm langsung di layar sebelum mencetak ke kertas fisik.",
      },
    ],
    tips: "Printer 58mm Bluetooth portabel dapat dihubungkan langsung dari HP atau laptop kasir tanpa perlu instalasi driver yang rumit.",
  },
];

// 2. PANDUAN MURNI UNTUK RETAIL (MODERN CHAIN / MINIMARKET / SUPERMARKET)
const RETAIL_GUIDE_SECTIONS: GuideSection[] = [
  {
    id: "retail-sop",
    title: "1. Standar Operasional Prosedur (SOP) Retail Modern",
    category: "STANDAR INDUSTRI",
    icon: Building2,
    summary:
      "Pedoman tata kelola retail berjejaring: multi-cabang, otorisasi staf bertingkat, kepatuhan pajak PPN 11%, dan audit persediaan.",
    steps: [
      {
        title: "Pemisahan Gudang Pusat vs Toko Display",
        desc: "Retail modern membagi stok ke Gudang Utama (Distribution Center) dan Toko Penjualan (Floor Store) untuk mencegah selisih inventori.",
      },
      {
        title: "Pengaturan Pajak PPN 11% Otomatis",
        desc: "Sistem otomatis menerapkan perhitungan PPN 11% pada setiap struk dan laporan pembukuan fiskal yang sah.",
      },
      {
        title: "Otorisasi Kasir & Supervisor",
        desc: "Kasir hanya memiliki akses ke layar POS kasir, sedangkan modifikasi harga modal, penerimaan PO, dan transfer stok dikontrol oleh Manager / Supervisor.",
      },
    ],
    tips: "Terapkan SOP harian yang disiplin: Buka Shift kasir di pagi hari, audit stok berkala, dan Tutup Shift serah terima uang di malam hari.",
  },
  {
    id: "retail-shift",
    title: "2. Sistem Shift Kasir & Saldo Kas Awal / Akhir (Cash Float)",
    category: "SHIFT & KEUANGAN",
    icon: Wallet,
    summary:
      "Mengelola modal awal laci kasir (starting float), audit perputaran uang tunai shift, dan serah terima kasir berikutnya.",
    steps: [
      {
        title: "SOP Buka Shift Kasir",
        desc: "Setiap kasir yang bertugas wajib menghitung modal laci kasir awal (misal Rp 200.000 untuk uang kembalian) sebelum memulai transaksi pertama.",
      },
      {
        title: "Pengawasan Transaksi Selama Shift",
        desc: "Seluruh transaksi tunai, QRIS, debit, dan kartu kredit tercatat spesifik per ID kasir yang sedang bertugas.",
      },
      {
        title: "SOP Tutup Shift & Settlement",
        desc: "Di akhir jam kerja, kasir menghitung total uang fisik di laci kasir dan membandingkannya dengan ringkasan sistem. Selisih kas (plus/minus) akan terlaporkan ke Supervisor.",
      },
    ],
    tips: "Jangan pernah mencampur uang pribadi kasir dengan uang laci kasir toko untuk mencegah selisih uang pada saat pergantian shift.",
  },
  {
    id: "retail-pos-barcode",
    title: "3. Kasir POS Barcode Scanner Laser & Layar Visual",
    category: "TRANSAKSI KASIR",
    icon: Barcode,
    summary:
      "Kecepatan tinggi pemindaian barcode EAN-13 / SKU dengan laser scanner USB/wireless dan verifikasi visual foto produk.",
    steps: [
      {
        title: "Pemindaian Otomatis dengan Scanner Barcode",
        desc: "Arahkan barcode scanner laser ke kode batang produk (EAN-13, UPC). Produk otomatis masuk ke keranjang belanja dalam hitungan milidetik.",
      },
      {
        title: "Verifikasi Visual Foto Produk di Layar",
        desc: "Layar kasir menampilkan foto produk beresolusi tinggi dan thumbnail keranjang, memastikan barang yang discan cocok 100% dengan fisik produk.",
      },
      {
        title: "Kalkulasi Pajak PPN 11% Terbuka",
        desc: "Rincian subtotal, potongan diskon, dan PPN 11% terhitung otomatis dan tertera transparan bagi pembeli.",
      },
      {
        title: "Metode Pembayaran Lengkap",
        desc: "Mendukung pembayaran Tunai, QRIS Dinamis/Statis, Transfer EDC Bank, dan Kartu Member Pelanggan.",
      },
    ],
    tips: "Kasir POS Toko&Retail mendukung tombol pintas keyboard dan deteksi otomatis scanner perangkat keras tanpa perlu mengklik kotak pencarian terlebih dahulu.",
  },
  {
    id: "retail-po-procurement",
    title: "4. Pengadaan Barang Resmi (Purchase Order & Receiving)",
    category: "PENGADAAN RESMI",
    icon: FileText,
    summary:
      "Alur pengadaan barang formal: Pembuatan Purchase Order (PO) ke Supplier $\rightarrow$ Approval $\rightarrow$ Good Receipt gudang.",
    steps: [
      {
        title: "Buat Dokumen Purchase Order (PO)",
        desc: "Supervisor membuat draft PO berisi daftar SKU, kuantiti karton/dus, dan estimasi tanggal kirim ke vendor distributor resmi.",
      },
      {
        title: "Persetujuan (PO Approval)",
        desc: "Manager cabang memeriksa dan menyetujui PO sebelum dikirimkan ke supplier via email atau sistem.",
      },
      {
        title: "Penerimaan Fisik Barang (Good Receipt)",
        desc: "Saat truk supplier tiba di dermaga loading dock gudang, staf gudang mencocokkan jumlah fisik dan kondisi kemasan dengan Surat Jalan Supplier $\rightarrow$ Sistem menambah stok resmi.",
      },
    ],
    tips: "Tolak penerimaan barang yang kemasannya penyok atau tanggal kadaluarsa (expired date) kurang dari standar retail (misal minimal 6 bulan).",
  },
  {
    id: "retail-transfer-stock",
    title: "5. Multi-Gudang & Transfer Stok Antar Gudang / Cabang",
    category: "LOGISTIK MULTI-LOKASI",
    icon: ArrowRightLeft,
    summary:
      "Prosedur mutasi barang antar gudang pusat (DC), gudang toko, dan cabang lain dengan dokumen Surat Jalan resmi.",
    steps: [
      {
        title: "Buat Surat Jalan Transfer Stok",
        desc: "Buka menu Transfer Stok $\rightarrow$ Pilih Gudang Asal (misal Gudang Pusat) dan Gudang Tujuan (misal Toko Lantai 1) $\rightarrow$ Masukkan item dan kuantiti.",
      },
      {
        title: "Status Dalam Pengiriman (In Transit)",
        desc: "Barang yang keluar dari gudang asal akan berstatus 'In Transit' sehingga tidak hilang dari neraca pembukuan selama di perjalanan.",
      },
      {
        title: "Konfirmasi Penerimaan di Cabang Tujuan",
        desc: "Petugas gudang penerima melakukan verifikasi fisik dan mengklik 'Terima Barang' $\rightarrow$ Stok gudang tujuan resmi bertambah.",
      },
    ],
    tips: "Selalu sertakan nomor dokumen Surat Jalan fisik pada armada kendaraan pengangkut sebagai bukti resmi pemeriksaan petugas.",
  },
  {
    id: "retail-retur",
    title: "6. Prosedur Retur Penjualan & Retur Pembelian ke Vendor",
    category: "RETUR & KLAIM",
    icon: RotateCcw,
    summary:
      "Mengelola pengembalian barang cacat dari pembeli atau retur barang rusak/mendekati expired kembali ke pabrik/vendor.",
    steps: [
      {
        title: "Retur Penjualan (Customer Return)",
        desc: "Jika pembeli mengembalikan produk rusak bersegel dengan membawa struk belanja, kasir memproses retur penjualan $\rightarrow$ Uang dikembalikan atau ditukar barang baru.",
      },
      {
        title: "Retur Pembelian (Vendor Return)",
        desc: "Barang rusak dari pabrik dikumpulkan di area retur gudang, dibuatkan dokumen Memo Retur Supplier, dan diserahkan kembali ke sales distributor saat jadwal retur.",
      },
    ],
    tips: "Setiap barang retur harus memiliki catatan alasan baku (Cacat Pabrik, Bocor Kemasan, Expired) untuk mempermudah klaim ganti rugi ke vendor.",
  },
  {
    id: "retail-audit-stock",
    title: "7. Audit Stok Minimum, Stock Opname & Analisis Fast Moving",
    category: "AUDIT & ANALITIK",
    icon: BarChart3,
    summary:
      "Menjaga ketersediaan barang dengan batas minimum ketat, stock opname berkala, dan analisis omset per cabang.",
    steps: [
      {
        title: "Pengaturan Threshold Stok Minimum (Alert)",
        desc: "Pada retail, atur batas alert minimum antara 15 hingga 50 unit (tergantung perputaran SKU). Jika stok menipis, sistem memunculkan indikator kuning/merah.",
      },
      {
        title: "Pelaksanaan Stock Opname Berkala",
        desc: "Lakukan pencocokan stok fisik rak toko dengan angka sistem secara bergilir per kategori (misal setiap hari Minggu malam).",
      },
      {
        title: "Pantau Produk Fast Moving vs Slow Moving",
        desc: "Buka laporan analitik untuk melihat 20% produk yang menyumbang 80% omset retail Anda untuk diprioritaskan ruang rak display utamanya.",
      },
    ],
    tips: "Tempatkan produk Fast Moving di rak setinggi pandangan mata (eye-level shelf) untuk memaksimalkan kecepatan transaksi dan penjualan.",
  },
  {
    id: "retail-printer-80mm",
    title: "8. Struk Standar 80mm Desktop / LAN & Profil Badan Usaha",
    category: "STRUK RESMI",
    icon: Printer,
    summary:
      "Cetak struk kasir ukuran standar 80mm lengkap dengan logo PT/CV, NPWP, barcode struk, dan integrasi laci uang otomatis (Cash Drawer).",
    steps: [
      {
        title: "Pilih Ukuran Kertas '80mm' di Pengaturan Bisnis",
        desc: "Pilih ukuran kertas 80mm (Desktop / Network Printer) untuk format struk lebar profesional berstandar minimarket/supermarket.",
      },
      {
        title: "Lengkapi Legalitas di Header Struk",
        desc: "Tuliskan Nama Badan Usaha (PT / CV / Koperasi), Nomor Izin Berusaha (NIB / NPWP), Alamat Cabang, dan No. Telepon Layanan Konsumen.",
      },
      {
        title: "Dukungan Cetak Barcode Invoice & Auto-Cutter",
        desc: "Struk 80mm mencantumkan barcode nomor struk kasir di bagian bawah untuk mempermudah scan ulang saat pembeli mengajukan komplain atau retur barang.",
      },
    ],
    tips: "Printer 80mm desktop dengan kabel LAN/Ethernet sangat direkomendasikan untuk retail dengan beberapa titik kasir karena kecepatannya tinggi dan lebih stabil.",
  },
];

export default function UserGuideView({
  businessType,
}: {
  businessType: "STORE" | "RETAIL";
}) {
  const isStore = businessType === "STORE";
  const currentSections = isStore ? TOKO_GUIDE_SECTIONS : RETAIL_GUIDE_SECTIONS;
  const [activeGuideId, setActiveGuideId] = useState(currentSections[0].id);

  const activeSection =
    currentSections.find((g) => g.id === activeGuideId) || currentSections[0];

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header Banner Murni sesuai jenis bisnis tanpa kategori/toggle switcher */}
      <div className="p-6 rounded-3xl bg-white border border-slate-200/90 shadow-2xs">
        <div className="flex items-center gap-2 mb-2">
          <span
            className={`text-[10px] font-black px-2.5 py-0.5 rounded-full uppercase tracking-wider ${
              isStore
                ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                : "bg-sky-50 text-sky-700 border border-sky-200"
            }`}
          >
            {isStore ? "Panduan Khusus Toko (UMKM)" : "Panduan Khusus Retail Modern"}
          </span>
          <span className="text-[11px] text-slate-400 font-medium">
            {currentSections.length} Modul Operasional
          </span>
        </div>

        <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2.5">
          <BookOpen className="w-6 h-6 text-[#00a4f4]" />
          {isStore
            ? "Buku Panduan Pengguna Toko (UMKM / Warung)"
            : "Buku Panduan Pengguna Retail Modern"}
        </h1>

        <p className="text-xs sm:text-sm text-slate-500 mt-1.5 leading-relaxed">
          {isStore
            ? "Petunjuk operasional praktis warung kelontong: transaksi kasir cepat tanpa barcode wajib, kulakan instan, buku kasbon tetangga, barang rusak/prive, dan struk thermal 58mm."
            : "Standar Operasional Prosedur (SOP) jaringan ritel modern: manajemen shift kasir, pemindaian barcode laser, multi-gudang, purchase order (PO), retur barang, dan struk 80mm."}
        </p>
      </div>

      {/* Guide Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Side: Topic Navigation */}
        <div className="lg:col-span-4 space-y-2">
          <div className="px-3 py-1 text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center justify-between">
            <span>Daftar Bab Panduan</span>
            <span className="font-mono text-[10px] text-slate-400">
              {currentSections.length} Bab
            </span>
          </div>

          {currentSections.map((sec) => {
            const Icon = sec.icon;
            const isActive = sec.id === activeGuideId;

            return (
              <button
                key={sec.id}
                onClick={() => setActiveGuideId(sec.id)}
                className={`w-full text-left p-3.5 rounded-2xl border transition-all flex items-center justify-between cursor-pointer ${
                  isActive
                    ? "bg-white border-[#00a4f4] shadow-md shadow-[#00a4f4]/15 ring-2 ring-[#00a4f4]/20"
                    : "bg-white border-slate-200/90 hover:border-slate-300 hover:bg-slate-50/60 shadow-2xs"
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                      isActive ? "bg-[#00a4f4] text-white" : "bg-slate-100 text-slate-600"
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <span className="text-[9px] font-bold uppercase tracking-wider text-slate-400 block truncate">
                      {sec.category}
                    </span>
                    <h3 className="font-extrabold text-xs text-slate-900 truncate">
                      {sec.title}
                    </h3>
                  </div>
                </div>

                <ChevronRight
                  className={`w-4 h-4 shrink-0 transition-transform ${
                    isActive ? "text-[#00a4f4] translate-x-1" : "text-slate-400"
                  }`}
                />
              </button>
            );
          })}
        </div>

        {/* Right Side: Detailed Content Card */}
        <div className="lg:col-span-8 p-6 sm:p-8 rounded-3xl bg-white border border-slate-200/90 shadow-2xs space-y-6">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-full bg-sky-50 text-[#00a4f4] border border-sky-200">
                {activeSection.category}
              </span>
              <span className="text-[10px] font-bold text-slate-400">
                {isStore ? "Khusus Operasional Warung" : "Khusus Standar Ritel"}
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-slate-900 mt-1">
              {activeSection.title}
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 mt-1.5 leading-relaxed">
              {activeSection.summary}
            </p>
          </div>

          {/* Steps */}
          <div className="space-y-4 pt-2 border-t border-slate-100">
            <h4 className="font-black text-xs uppercase tracking-wider text-slate-400">
              Langkah-Langkah & Prosedur Praktis:
            </h4>

            <div className="space-y-3.5">
              {activeSection.steps.map((st, idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-start gap-3.5"
                >
                  <div className="w-6 h-6 rounded-full bg-[#00a4f4] text-white font-extrabold text-xs flex items-center justify-center shrink-0 mt-0.5 shadow-2xs">
                    {idx + 1}
                  </div>
                  <div className="min-w-0 flex-1">
                    <h5 className="font-extrabold text-xs text-slate-900">{st.title}</h5>
                    <p className="text-xs text-slate-600 mt-1 leading-relaxed">{st.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Pro Tips Box */}
          <div className="p-4 rounded-2xl bg-amber-50/80 border border-amber-200/90 text-amber-900 text-xs flex items-start gap-3">
            <Lightbulb className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <strong className="font-extrabold block mb-0.5">
                Rekomendasi Praktis:
              </strong>
              <p className="leading-relaxed">{activeSection.tips}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}