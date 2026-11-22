import { getCurrentBusiness } from "@/src/lib/auth";
import { prisma } from "@/src/lib/prisma";
import { redirect } from "next/navigation";
import { StockMovementType } from "@prisma/client";
import StockInView, {
  StockInHistoryItem,
  StockProductOption,
  SupplierOption,
} from "@/src/components/dashboard/StockInView";

export default async function StockInPage() {
  const current = await getCurrentBusiness();
  if (!current) redirect("/login");
  const { business } = current;

  // 1. Get products and their current main warehouse stock
  const rawProducts = await prisma.product.findMany({
    where: { businessId: business.id },
    select: {
      id: true,
      name: true,
      sku: true,
      buyPrice: true,
      unit: true,
      inventories: {
        select: {
          quantity: true,
        },
      },
    },
    orderBy: { name: "asc" },
  });

  const products: StockProductOption[] = rawProducts.map((p) => ({
    id: p.id,
    name: p.name,
    sku: p.sku,
    currentStock: p.inventories.reduce((sum, inv) => sum + inv.quantity, 0),
    buyPrice: Number(p.buyPrice),
    unit: p.unit,
  }));

  // 2. Get suppliers
  const rawSuppliers = await prisma.supplier.findMany({
    where: { businessId: business.id },
    select: {
      id: true,
      name: true,
      phone: true,
    },
    orderBy: { name: "asc" },
  });

  const suppliers: SupplierOption[] = rawSuppliers.map((s) => ({
    id: s.id,
    name: s.name,
    phone: s.phone,
  }));

  // 3. Get Stock In movements history
  const stockInTypes: StockMovementType[] = [
    StockMovementType.STOCK_IN,
    StockMovementType.PURCHASE,
  ].filter(Boolean) as StockMovementType[];

  const rawMovements = await prisma.inventoryMovement.findMany({
    where: {
      businessId: business.id,
      type: {
        in: stockInTypes,
      },
    },
    include: {
      product: {
        select: {
          name: true,
          sku: true,
        },
      },
    },
    orderBy: { createdAt: "desc" },
    take: 50,
  });

  const history: StockInHistoryItem[] = rawMovements.map((m) => ({
    id: m.id,
    productName: m.product.name,
    sku: m.product.sku,
    quantity: m.quantity,
    notes: m.notes,
    createdAt: m.createdAt.toISOString(),
  }));

  return (
    <StockInView
      currency={business.currency}
      businessType={business.businessType}
      products={products}
      suppliers={suppliers}
      history={history}
    />
  );
}
