import { getCurrentBusiness } from "@/src/lib/auth";
import { prisma } from "@/src/lib/prisma";
import { redirect } from "next/navigation";
import PurchasingManagerView from "@/src/components/purchasing/PurchasingManagerView";

export default async function PurchasingPage() {
  const current = await getCurrentBusiness();
  if (!current) redirect("/login");

  const { business } = current;

  const [suppliersRaw, posRaw, productsRaw, warehousesRaw] = await Promise.all([
    prisma.supplier.findMany({
      where: { businessId: business.id },
      include: { _count: { select: { purchaseOrders: true } } },
      orderBy: { createdAt: "desc" },
    }),
    prisma.purchaseOrder.findMany({
      where: { businessId: business.id },
      include: {
        supplier: { select: { name: true } },
        warehouse: { select: { name: true } },
        createdBy: { select: { name: true } },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.product.findMany({
      where: { businessId: business.id, isActive: true },
      select: { id: true, name: true, sku: true, buyPrice: true },
      orderBy: { name: "asc" },
    }),
    prisma.warehouse.findMany({
      where: { businessId: business.id, isActive: true },
      select: { id: true, name: true, code: true },
      orderBy: { isDefault: "desc" },
    }),
  ]);

  const suppliers = suppliersRaw.map((s) => ({
    id: s.id,
    name: s.name,
    code: s.code,
    contactPerson: s.contactPerson,
    phone: s.phone,
    address: s.address,
    poCount: s._count.purchaseOrders,
  }));

  const purchaseOrders = posRaw.map((po) => ({
    id: po.id,
    poNumber: po.poNumber,
    supplierName: po.supplier.name,
    warehouseName: po.warehouse.name,
    status: po.status,
    totalAmount: Number(po.totalAmount),
    createdByName: po.createdBy.name,
    createdAt: po.createdAt.toISOString(),
  }));

  const products = productsRaw.map((p) => ({
    id: p.id,
    name: p.name,
    sku: p.sku,
    buyPrice: Number(p.buyPrice),
  }));

  return (
    <PurchasingManagerView
      suppliers={suppliers}
      purchaseOrders={purchaseOrders}
      products={products}
      warehouses={warehousesRaw}
      currency={business.currency}
    />
  );
}
