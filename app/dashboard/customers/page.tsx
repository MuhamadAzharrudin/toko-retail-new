import { getCurrentBusiness } from "@/src/lib/auth";
import { prisma } from "@/src/lib/prisma";
import { redirect } from "next/navigation";
import CustomersManagerView from "@/src/components/customers/CustomersManagerView";

export default async function CustomersPage() {
  const current = await getCurrentBusiness();
  if (!current) redirect("/login");

  const { business } = current;
  const isStore = business.businessType === "STORE";

  const customersRaw = await prisma.customer.findMany({
    where: { businessId: business.id },
    orderBy: { createdAt: "desc" },
  });

  const customers = customersRaw.map((c) => ({
    id: c.id,
    name: c.name,
    phone: c.phone,
    address: c.address,
    tier: c.tier,
    totalSpent: Number(c.totalSpent),
    points: c.points,
    debtBalance: Number(c.debtBalance),
  }));

  return (
    <CustomersManagerView
      customers={customers}
      currency={business.currency}
      isStore={isStore}
    />
  );
}
