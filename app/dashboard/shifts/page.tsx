import { getCurrentBusiness } from "@/src/lib/auth";
import { prisma } from "@/src/lib/prisma";
import { redirect } from "next/navigation";
import ShiftsManagerView from "@/src/components/shifts/ShiftsManagerView";

export default async function ShiftsPage() {
  const current = await getCurrentBusiness();
  if (!current) redirect("/login");

  const { business } = current;

  const [shiftsRaw, registersRaw] = await Promise.all([
    prisma.cashierShift.findMany({
      where: { businessId: business.id },
      include: {
        cashier: { select: { name: true } },
        cashRegister: { select: { name: true } },
        _count: { select: { sales: true } },
      },
      orderBy: { startTime: "desc" },
    }),
    prisma.cashRegister.findMany({
      where: { businessId: business.id, isActive: true },
      select: { id: true, name: true, code: true },
    }),
  ]);

  const shifts = shiftsRaw.map((s) => ({
    id: s.id,
    cashRegisterName: s.cashRegister.name,
    cashierName: s.cashier.name,
    startTime: s.startTime.toISOString(),
    endTime: s.endTime?.toISOString() || null,
    startingCash: Number(s.startingCash),
    expectedCash: Number(s.expectedCash),
    actualCash: s.actualCash ? Number(s.actualCash) : null,
    cashDifference: s.cashDifference ? Number(s.cashDifference) : null,
    totalSales: Number(s.totalSales),
    status: s.status,
    salesCount: s._count.sales,
  }));

  return (
    <ShiftsManagerView
      shifts={shifts}
      registers={registersRaw}
      currency={business.currency}
    />
  );
}
