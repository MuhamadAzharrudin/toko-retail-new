import { getCurrentBusiness } from "@/src/lib/auth";
import { prisma } from "@/src/lib/prisma";
import { redirect } from "next/navigation";
import { StockMovementType } from "@prisma/client";
import StockOutView, {
  StockOutHistoryItem,
  StockOutProductOption,
} from "@/src/components/dashboard/StockOutView";

export default async function StockOutPage() {
  const current = await getCurrentBusiness();
  if (!current) redirect("/login");
  const { business } = current;

  // 1. Get products and their current stock
  const rawProducts = await prisma.product.findMany({
    where: { businessId: business.id },
    select: {
      id: true,
      name: true,
      sku: true,
      unit: true,
      inventories: {
        select: {
          quantity: true,
        },
      },
    },
    orderBy: { name: "asc" },
  });

  const products: StockOutProductOption[] = rawProducts.map((p) => ({
    id: p.id,
    name: p.name,
    sku: p.sku,
    currentStock: p.inventories.reduce((sum, inv) => sum + inv.quantity, 0),
    unit: p.unit,
  }));

  // 2. Get Stock Out movements history
  const stockOutTypes: StockMovementType[] = [
    StockMovementType.STOCK_OUT,
    StockMovementType.DAMAGE,
    StockMovementType.RETURN,
  ].filter(Boolean) as StockMovementType[];

  const rawMovements = await prisma.inventoryMovement.findMany({
    where: {
      businessId: business.id,
      type: {
        in: stockOutTypes,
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

  const history: StockOutHistoryItem[] = rawMovements.map((m) => ({
    id: m.id,
    productName: m.product.name,
    sku: m.product.sku,
    quantity: m.quantity,
    notes: m.notes,
    createdAt: m.createdAt.toISOString(),
  }));

  return (
    <StockOutView
      businessType={business.businessType}
      products={products}
      history={history}
    />
  );
}
