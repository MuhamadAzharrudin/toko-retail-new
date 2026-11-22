import { getCurrentBusiness } from "@/src/lib/auth";
import { prisma } from "@/src/lib/prisma";
import { redirect } from "next/navigation";
import WarehouseManagerView from "@/src/components/warehouses/WarehouseManagerView";

export default async function WarehousesPage() {
  const current = await getCurrentBusiness();
  if (!current) redirect("/login");

  const { business } = current;

  const [warehousesRaw, transfersRaw, productsRaw] = await Promise.all([
    prisma.warehouse.findMany({
      where: { businessId: business.id },
      include: {
        branch: { select: { name: true } },
        inventories: { select: { id: true } },
      },
    }),
    prisma.stockTransfer.findMany({
      where: { businessId: business.id },
      include: {
        sourceWarehouse: { select: { name: true } },
        destWarehouse: { select: { name: true } },
        createdBy: { select: { name: true } },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.product.findMany({
      where: { businessId: business.id, isActive: true },
      select: { id: true, name: true, sku: true },
      orderBy: { name: "asc" },
    }),
  ]);

  const warehouses = warehousesRaw.map((w) => ({
    id: w.id,
    name: w.name,
    code: w.code,
    isDefault: w.isDefault,
    branchName: w.branch?.name || null,
    skuCount: w.inventories.length,
  }));

  const transfers = transfersRaw.map((t) => ({
    id: t.id,
    transferNumber: t.transferNumber,
    sourceWarehouseName: t.sourceWarehouse.name,
    destWarehouseName: t.destWarehouse.name,
    status: t.status,
    createdByName: t.createdBy.name,
    createdAt: t.createdAt.toISOString(),
  }));

  return (
    <WarehouseManagerView
      warehouses={warehouses}
      transfers={transfers}
      products={productsRaw}
    />
  );
}
