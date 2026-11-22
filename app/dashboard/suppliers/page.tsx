import { getCurrentBusiness } from "@/src/lib/auth";
import { prisma } from "@/src/lib/prisma";
import { redirect } from "next/navigation";
import SuppliersView, { SupplierItem } from "@/src/components/dashboard/SuppliersView";

export default async function SuppliersPage() {
  const current = await getCurrentBusiness();
  if (!current) redirect("/login");
  const { business } = current;

  const rawSuppliers = await prisma.supplier.findMany({
    where: { businessId: business.id },
    include: {
      _count: {
        select: { purchaseOrders: true },
      },
    },
    orderBy: { name: "asc" },
  });

  const suppliers: SupplierItem[] = rawSuppliers.map((s) => ({
    id: s.id,
    name: s.name,
    code: s.code,
    contactPerson: s.contactPerson,
    phone: s.phone,
    email: s.email,
    address: s.address,
    poCount: s._count.purchaseOrders,
    createdAt: s.createdAt.toISOString(),
  }));

  return (
    <SuppliersView
      businessType={business.businessType}
      suppliers={suppliers}
    />
  );
}
