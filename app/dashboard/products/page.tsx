import { getCurrentBusiness } from "@/src/lib/auth";
import { prisma } from "@/src/lib/prisma";
import { redirect } from "next/navigation";
import ProductsManagerView from "@/src/components/products/ProductsManagerView";

export default async function ProductsPage() {
  const current = await getCurrentBusiness();
  if (!current) redirect("/login");

  const { business } = current;

  const [productsRaw, categoriesRaw] = await Promise.all([
    prisma.product.findMany({
      where: { businessId: business.id },
      include: {
        category: { select: { id: true, name: true } },
        inventories: { select: { quantity: true } },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.productCategory.findMany({
      where: { businessId: business.id },
      select: { id: true, name: true, color: true },
      orderBy: { name: "asc" },
    }),
  ]);

  const products = productsRaw.map((p) => ({
    id: p.id,
    name: p.name,
    sku: p.sku,
    barcode: p.barcode,
    image: p.image,
    buyPrice: Number(p.buyPrice),
    sellPrice: Number(p.sellPrice),
    unit: p.unit,
    minStockAlert: p.minStockAlert,
    category: p.category,
    totalStock: p.inventories.reduce((sum, inv) => sum + inv.quantity, 0),
  }));

  return (
    <ProductsManagerView
      products={products}
      categories={categoriesRaw}
      currency={business.currency}
      lowStockThreshold={business.settings?.lowStockThreshold ?? 5}
    />
  );
}
