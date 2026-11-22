import { getCurrentBusiness } from "@/src/lib/auth";
import { prisma } from "@/src/lib/prisma";
import { redirect } from "next/navigation";
import CategoriesView, { CategoryItem } from "@/src/components/dashboard/CategoriesView";

export default async function CategoriesPage() {
  const current = await getCurrentBusiness();
  if (!current) redirect("/login");
  const { business } = current;

  const rawCategories = await prisma.productCategory.findMany({
    where: { businessId: business.id },
    include: {
      _count: {
        select: { products: true },
      },
    },
    orderBy: { name: "asc" },
  });

  const categories: CategoryItem[] = rawCategories.map((c) => ({
    id: c.id,
    name: c.name,
    slug: c.slug,
    description: c.description,
    color: c.color,
    productCount: c._count.products,
    createdAt: c.createdAt.toISOString(),
  }));

  return (
    <CategoriesView
      categories={categories}
      businessType={business.businessType}
    />
  );
}
