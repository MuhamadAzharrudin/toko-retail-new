import { getCurrentBusiness } from "@/src/lib/auth";
import { prisma } from "@/src/lib/prisma";
import { redirect } from "next/navigation";
import PosInterface from "@/src/components/pos/PosInterface";



export default async function PosPage() {
  const current = await getCurrentBusiness();
  if (!current) redirect("/login");

  const { business } = current;

  // Find default warehouse for stock
  const warehouse = await prisma.warehouse.findFirst({
    where: { businessId: business.id, isActive: true },
    orderBy: { isDefault: "desc" },
  });

  // Fetch products, categories, customers for this business
  const [productsRaw, categoriesRaw, customersRaw] = await Promise.all([
    prisma.product.findMany({
      where: { businessId: business.id, isActive: true },
      include: {
        category: { select: { id: true, name: true } },
        inventories: {
          where: warehouse ? { warehouseId: warehouse.id } : undefined,
          select: { quantity: true },
        },
      },
      orderBy: { name: "asc" },
    }),
    prisma.productCategory.findMany({
      where: { businessId: business.id, isActive: true },
      select: { id: true, name: true, slug: true, color: true },
      orderBy: { name: "asc" },
    }),
    prisma.customer.findMany({
      where: { businessId: business.id, isActive: true },
      select: { id: true, name: true, phone: true, tier: true },
      orderBy: { name: "asc" },
    }),
  ]);

  const products = productsRaw.map((p) => ({
    id: p.id,
    name: p.name,
    sku: p.sku,
    barcode: p.barcode,
    image: p.image,
    sellPrice: Number(p.sellPrice),
    buyPrice: Number(p.buyPrice),
    unit: p.unit,
    category: p.category,
    stock: p.inventories[0]?.quantity ?? 0,
  }));

  return (
    <PosInterface
      businessName={business.name}
      businessType={business.businessType}
      currency={business.currency}
      taxRate={Number(business.settings?.taxRate ?? 11)}
      enableTax={business.settings?.enableTax ?? false}
      products={products}
      categories={categoriesRaw}
      customers={customersRaw}
    />
  );
}
