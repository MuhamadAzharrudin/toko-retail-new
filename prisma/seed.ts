import { PrismaClient, BusinessType, MembershipStatus, StockMovementType, ShiftStatus, PaymentMethod, PaymentStatus, SubscriptionStatus } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Seeding RetailFlow initial data...");

  // Clear existing data in reverse order of foreign keys
  await prisma.auditLog.deleteMany();
  await prisma.expense.deleteMany();
  await prisma.payment.deleteMany();
  await prisma.saleItem.deleteMany();
  await prisma.sale.deleteMany();
  await prisma.cashierShift.deleteMany();
  await prisma.cashRegister.deleteMany();
  await prisma.customer.deleteMany();
  await prisma.purchaseOrderItem.deleteMany();
  await prisma.purchaseOrder.deleteMany();
  await prisma.supplier.deleteMany();
  await prisma.stockTransferItem.deleteMany();
  await prisma.stockTransfer.deleteMany();
  await prisma.inventoryMovement.deleteMany();
  await prisma.inventory.deleteMany();
  await prisma.productVariant.deleteMany();
  await prisma.product.deleteMany();
  await prisma.productCategory.deleteMany();
  await prisma.warehouse.deleteMany();
  await prisma.branch.deleteMany();
  await prisma.permission.deleteMany();
  await prisma.role.deleteMany();
  await prisma.businessMembership.deleteMany();
  await prisma.businessSettings.deleteMany();
  await prisma.business.deleteMany();
  await prisma.user.deleteMany();

  const passwordHash = await bcrypt.hash("password123", 10);
  const superAdminPasswordHash = await bcrypt.hash("developersuperadmin", 10);

  // 0. CREATE SUPERADMIN
  const superAdmin = await prisma.user.create({
    data: {
      email: "developer@superadmin.id",
      name: "Developer Super Admin",
      passwordHash: superAdminPasswordHash,
      phone: "089999999999",
      isSuperAdmin: true,
    },
  });
  console.log("👑 Super Admin created:", superAdmin.email);

  // 1. CREATE USERS
  const userStoreOwner = await prisma.user.create({
    data: {
      email: "store@retailflow.id",
      name: "Budi Santoso (Store Owner)",
      passwordHash,
      phone: "081234567891",
    },
  });

  const userRetailOwner = await prisma.user.create({
    data: {
      email: "retail@retailflow.id",
      name: "Hendrik Wijaya (Retail Owner)",
      passwordHash,
      phone: "081234567892",
    },
  });

  const userCashier = await prisma.user.create({
    data: {
      email: "kasir@retailflow.id",
      name: "Siti Rahma (Kasir Toko)",
      passwordHash,
      phone: "081234567893",
    },
  });

  const userWarehouse = await prisma.user.create({
    data: {
      email: "gudang@retailflow.id",
      name: "Agus Pratama (Manager Gudang)",
      passwordHash,
      phone: "081234567894",
    },
  });

  // ---------------------------------------------------------------------------
  // 2. DEMO BUSINESS 1: STORE MODE (Toko Berkah Sejahtera)
  // ---------------------------------------------------------------------------
  console.log("🏪 Creating STORE Business (Toko Berkah Sejahtera)...");

  const storeBiz = await prisma.business.create({
    data: {
      name: "Toko Berkah Sejahtera",
      slug: "toko-berkah",
      legalName: "UD Berkah Sejahtera",
      phone: "081234567890",
      email: "info@tokoberkah.com",
      address: "Jl. Merdeka No. 45, Bandung",
      businessType: BusinessType.STORE,
      currency: "IDR",
      timezone: "Asia/Jakarta",
      subscriptionStatus: SubscriptionStatus.TRIAL,
      trialEndsAt: new Date(Date.now() + 6 * 24 * 60 * 60 * 1000), // 6 days left in trial
      settings: {
        create: {
          allowNegativeStock: false,
          lowStockThreshold: 5,
          enableTax: false,
          posFastMode: true,
          receiptHeader: "TOKO BERKAH SEJAHTERA\nSedia Sembako & Kebutuhan Pokok Murah",
          receiptFooter: "Terima kasih telah berbelanja di Toko Berkah!\nBarang yang sudah dibeli tidak dapat ditukar.",
        },
      },
      memberships: {
        create: [
          {
            userId: userStoreOwner.id,
            isOwner: true,
            status: MembershipStatus.ACTIVE,
          },
          {
            userId: userCashier.id,
            isOwner: false,
            status: MembershipStatus.ACTIVE,
          },
        ],
      },
    },
  });

  // Default Store Branch & Warehouse
  const storeBranch = await prisma.branch.create({
    data: {
      businessId: storeBiz.id,
      name: "Toko Utama Merdeka",
      code: "BR-TB01",
      address: "Jl. Merdeka No. 45, Bandung",
      phone: "081234567890",
      isMain: true,
    },
  });

  const storeWarehouse = await prisma.warehouse.create({
    data: {
      businessId: storeBiz.id,
      branchId: storeBranch.id,
      name: "Gudang Depan Toko",
      code: "WH-TB01",
      isDefault: true,
    },
  });

  const storeRegister = await prisma.cashRegister.create({
    data: {
      businessId: storeBiz.id,
      branchId: storeBranch.id,
      name: "Kasir 1 Toko",
      code: "POS-01",
    },
  });

  // Categories for STORE
  const catSembako = await prisma.productCategory.create({
    data: { businessId: storeBiz.id, name: "Sembako & Beras", slug: "sembako", color: "#10b981" },
  });
  const catMinuman = await prisma.productCategory.create({
    data: { businessId: storeBiz.id, name: "Minuman & Snack", slug: "minuman-snack", color: "#f59e0b" },
  });
  const catBumbu = await prisma.productCategory.create({
    data: { businessId: storeBiz.id, name: "Bumbu Dapur", slug: "bumbu-dapur", color: "#ef4444" },
  });

  // Products for STORE
  const storeProductsData = [
    { name: "Beras Pandan Wangi 5kg", sku: "BRS-PW-05", barcode: "899100100001", catId: catSembako.id, buy: 68000, sell: 75000, stock: 50 },
    { name: "Minyak Goreng Sania 2L", sku: "MYK-SN-02", barcode: "899100100002", catId: catSembako.id, buy: 33000, sell: 36500, stock: 40 },
    { name: "Gula Pasir Gulaku 1kg", sku: "GLA-GK-01", barcode: "899100100003", catId: catSembako.id, buy: 15500, sell: 17500, stock: 80 },
    { name: "Telur Ayam Negeri 1kg", sku: "TLR-AY-01", barcode: "899100100004", catId: catSembako.id, buy: 26000, sell: 29000, stock: 35 },
    { name: "Teh Botol Sosro 450ml", sku: "MNM-TBS-01", barcode: "899100100005", catId: catMinuman.id, buy: 4000, sell: 5500, stock: 120 },
    { name: "Indomie Goreng Original", sku: "SNK-IDM-01", barcode: "899100100006", catId: catMinuman.id, buy: 2700, sell: 3500, stock: 200 },
    { name: "Kecap Manis Bango 520ml", sku: "BMB-KCP-01", barcode: "899100100007", catId: catBumbu.id, buy: 21000, sell: 24000, stock: 25 },
    { name: "Garam Dapur Cap Kapal 250g", sku: "BMB-GRM-01", barcode: "899100100008", catId: catBumbu.id, buy: 2500, sell: 3500, stock: 60 },
  ];

  for (const item of storeProductsData) {
    const prod = await prisma.product.create({
      data: {
        businessId: storeBiz.id,
        categoryId: item.catId,
        name: item.name,
        slug: item.sku.toLowerCase(),
        sku: item.sku,
        barcode: item.barcode,
        buyPrice: item.buy,
        sellPrice: item.sell,
        unit: "pcs",
        minStockAlert: 5,
        trackStock: true,
      },
    });

    await prisma.inventory.create({
      data: {
        businessId: storeBiz.id,
        warehouseId: storeWarehouse.id,
        productId: prod.id,
        quantity: item.stock,
      },
    });

    await prisma.inventoryMovement.create({
      data: {
        businessId: storeBiz.id,
        warehouseId: storeWarehouse.id,
        productId: prod.id,
        type: StockMovementType.PURCHASE,
        quantity: item.stock,
        notes: "Initial inventory stock",
      },
    });
  }

  // Customers for Store
  const custUmum = await prisma.customer.create({
    data: {
      businessId: storeBiz.id,
      name: "Pelanggan Umum (Walk-in)",
      phone: "080000000001",
      tier: "REGULAR",
    },
  });

  const custLangganan = await prisma.customer.create({
    data: {
      businessId: storeBiz.id,
      name: "Ibu Maryam (Tetangga)",
      phone: "081299887766",
      tier: "VIP",
      debtBalance: 50000,
    },
  });

  // Open Shift & Sample Sale for Store
  const storeShift = await prisma.cashierShift.create({
    data: {
      businessId: storeBiz.id,
      cashRegisterId: storeRegister.id,
      cashierId: userCashier.id,
      startTime: new Date(Date.now() - 4 * 3600 * 1000),
      startingCash: 200000,
      expectedCash: 357000,
      totalSales: 157000,
      totalCash: 157000,
      status: ShiftStatus.OPEN,
    },
  });

  const sampleSale = await prisma.sale.create({
    data: {
      businessId: storeBiz.id,
      branchId: storeBranch.id,
      cashierShiftId: storeShift.id,
      customerId: custLangganan.id,
      invoiceNumber: "INV-TB-202611-001",
      subtotal: 157000,
      discount: 0,
      tax: 0,
      total: 157000,
      paymentStatus: PaymentStatus.PAID,
      createdById: userCashier.id,
      payments: {
        create: {
          businessId: storeBiz.id,
          method: PaymentMethod.CASH,
          amount: 157000,
        },
      },
    },
  });

  // ---------------------------------------------------------------------------
  // 3. DEMO BUSINESS 2: RETAIL ENTERPRISE MODE (RetailFlow Mega Market)
  // ---------------------------------------------------------------------------
  console.log("🏢 Creating RETAIL Business (RetailFlow Mega Market)...");

  const retailBiz = await prisma.business.create({
    data: {
      name: "RetailFlow Mega Market",
      slug: "retailflow-mega",
      legalName: "PT RetailFlow Indonesia Pratama",
      taxId: "01.234.567.8-901.000",
      phone: "021-5558899",
      email: "corporate@retailflow.id",
      address: "Sentra Bisnis Thamrin Tower Lt. 12, Jakarta Pusat",
      businessType: BusinessType.RETAIL,
      currency: "IDR",
      timezone: "Asia/Jakarta",
      subscriptionStatus: SubscriptionStatus.ACTIVE,
      subscriptionEndsAt: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000), // Active 1 year
      settings: {
        create: {
          allowNegativeStock: false,
          lowStockThreshold: 15,
          enableTax: true,
          taxRate: 11.0,
          posFastMode: false,
          receiptHeader: "RETAILFLOW MEGA MARKET - GRAND INDONESIA\nPT RETAILFLOW INDONESIA PRATAMA\nNPWP: 01.234.567.8-901.000",
          receiptFooter: "Pusat Bantuan CS: 0800-1-RETAIL\nSimpan struk ini sebagai bukti garansi & retur resmi (maks 7 hari).",
        },
      },
      memberships: {
        create: [
          {
            userId: userRetailOwner.id,
            isOwner: true,
            status: MembershipStatus.ACTIVE,
          },
          {
            userId: userWarehouse.id,
            isOwner: false,
            status: MembershipStatus.ACTIVE,
          },
        ],
      },
    },
  });

  // Multiple Branches for Retail
  const branchCentral = await prisma.branch.create({
    data: {
      businessId: retailBiz.id,
      name: "Grand Flagship Jakarta Thamrin",
      code: "BR-JKT01",
      address: "Thamrin Boulevard No. 1, Jakarta Pusat",
      phone: "021-5551101",
      isMain: true,
    },
  });

  const branchSurabaya = await prisma.branch.create({
    data: {
      businessId: retailBiz.id,
      name: "Cabang Surabaya Gubeng",
      code: "BR-SBY01",
      address: "Jl. Raya Gubeng No. 88, Surabaya",
      phone: "031-7772201",
      isMain: false,
    },
  });

  // Multiple Warehouses for Retail
  const whCentral = await prisma.warehouse.create({
    data: {
      businessId: retailBiz.id,
      branchId: branchCentral.id,
      name: "Central Distribution Center (CDC Cikarang)",
      code: "WH-CDC01",
      isDefault: true,
    },
  });

  const whJakartaStore = await prisma.warehouse.create({
    data: {
      businessId: retailBiz.id,
      branchId: branchCentral.id,
      name: "Gudang Toko Thamrin",
      code: "WH-JKT-STORE",
      isDefault: false,
    },
  });

  const whSurabaya = await prisma.warehouse.create({
    data: {
      businessId: retailBiz.id,
      branchId: branchSurabaya.id,
      name: "Gudang Hub Jawa Timur",
      code: "WH-SBY-HUB",
      isDefault: false,
    },
  });

  // Retail Cash Registers
  await prisma.cashRegister.createMany({
    data: [
      { businessId: retailBiz.id, branchId: branchCentral.id, name: "POS Terminal 01 - Grand Thamrin", code: "POS-THM-01" },
      { businessId: retailBiz.id, branchId: branchCentral.id, name: "POS Terminal 02 - Grand Thamrin", code: "POS-THM-02" },
      { businessId: retailBiz.id, branchId: branchSurabaya.id, name: "POS Terminal 01 - Surabaya", code: "POS-SBY-01" },
    ],
  });

  // Retail Categories
  const catElektronik = await prisma.productCategory.create({
    data: { businessId: retailBiz.id, name: "Elektronik & Gadget", slug: "elektronik", color: "#3b82f6" },
  });
  const catFashion = await prisma.productCategory.create({
    data: { businessId: retailBiz.id, name: "Fashion & Pakaian", slug: "fashion", color: "#ec4899" },
  });
  const catHousehold = await prisma.productCategory.create({
    data: { businessId: retailBiz.id, name: "Peralatan Rumah Tangga", slug: "household", color: "#8b5cf6" },
  });

  // Retail Products
  const retailProductsData = [
    { name: "Wireless Bluetooth Earbuds Pro", sku: "ELC-EBD-01", barcode: "899200100001", catId: catElektronik.id, buy: 180000, sell: 299000, cdcStock: 250, storeStock: 45 },
    { name: "Smart LED TV 43 Inch 4K UHD", sku: "ELC-TV43-01", barcode: "899200100002", catId: catElektronik.id, buy: 2800000, sell: 3699000, cdcStock: 60, storeStock: 10 },
    { name: "Powerbank Fast Charge 20000mAh", sku: "ELC-PWB-01", barcode: "899200100003", catId: catElektronik.id, buy: 140000, sell: 249000, cdcStock: 300, storeStock: 80 },
    { name: "Kemeja Oxford Pria Lengan Panjang", sku: "FSH-KMJ-01", barcode: "899200100004", catId: catFashion.id, buy: 95000, sell: 189000, cdcStock: 150, storeStock: 50 },
    { name: "Air Fryer Digital 4.5 Liter", sku: "HSH-AF-01", barcode: "899200100005", catId: catHousehold.id, buy: 420000, sell: 699000, cdcStock: 80, storeStock: 20 },
  ];

  for (const item of retailProductsData) {
    const prod = await prisma.product.create({
      data: {
        businessId: retailBiz.id,
        categoryId: item.catId,
        name: item.name,
        slug: item.sku.toLowerCase(),
        sku: item.sku,
        barcode: item.barcode,
        buyPrice: item.buy,
        sellPrice: item.sell,
        unit: "unit",
        minStockAlert: 10,
        trackStock: true,
      },
    });

    // Stock in CDC (Central Distribution)
    await prisma.inventory.create({
      data: {
        businessId: retailBiz.id,
        warehouseId: whCentral.id,
        productId: prod.id,
        quantity: item.cdcStock,
      },
    });

    // Stock in Store Thamrin
    await prisma.inventory.create({
      data: {
        businessId: retailBiz.id,
        warehouseId: whJakartaStore.id,
        productId: prod.id,
        quantity: item.storeStock,
      },
    });
  }

  // Suppliers for Retail
  const suppElektronik = await prisma.supplier.create({
    data: {
      businessId: retailBiz.id,
      name: "PT Mega Elektronik Sukses",
      code: "SUP-ELEK-01",
      contactPerson: "Bpk. Hendro",
      email: "hendro@megaelektronik.co.id",
      phone: "021-88997766",
      address: "Kawasan Industri MM2100 Blok C-4, Cibitung, Bekasi",
    },
  });

  // Stock Transfer Demo (CDC to Store Thamrin)
  const transferDemo = await prisma.stockTransfer.create({
    data: {
      businessId: retailBiz.id,
      transferNumber: "TRF-202611-0001",
      sourceWarehouseId: whCentral.id,
      destWarehouseId: whJakartaStore.id,
      status: "SHIPPED",
      notes: "Pengiriman stok mingguan persiapan weekend promo",
      createdById: userWarehouse.id,
    },
  });

  console.log("✅ Seed completed successfully!");
}

main()
  .catch((e) => {
    console.error("❌ Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
