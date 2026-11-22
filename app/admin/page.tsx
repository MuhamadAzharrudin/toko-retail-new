import { requireSuperAdmin } from "@/src/lib/auth";
import { prisma } from "@/src/lib/prisma";
import { redirect } from "next/navigation";
import SuperadminDashboardView, {
  AdminBusinessItem,
  RecentActivityItem,
} from "@/src/components/admin/SuperadminDashboardView";

export default async function SuperadminPage() {
  const superAdmin = await requireSuperAdmin();
  if (!superAdmin) redirect("/login");

  const rawBusinesses = await prisma.business.findMany({
    include: {
      memberships: {
        where: { isOwner: true },
        include: {
          user: true,
        },
      },
      sales: {
        select: {
          total: true,
        },
      },
      _count: {
        select: {
          products: true,
          sales: true,
          branches: true,
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  const businesses: AdminBusinessItem[] = rawBusinesses.map((b) => {
    const ownerMembership = b.memberships[0];
    const revenue = b.sales.reduce((sum, s) => sum + Number(s.total), 0);

    return {
      id: b.id,
      name: b.name,
      slug: b.slug,
      businessType: b.businessType,
      currency: b.currency,
      isActive: b.isActive,
      subscriptionStatus: b.subscriptionStatus,
      trialEndsAt: b.trialEndsAt ? b.trialEndsAt.toISOString() : null,
      subscriptionEndsAt: b.subscriptionEndsAt ? b.subscriptionEndsAt.toISOString() : null,
      createdAt: b.createdAt.toISOString(),
      owner: ownerMembership
        ? {
            id: ownerMembership.user.id,
            name: ownerMembership.user.name,
            email: ownerMembership.user.email,
            phone: ownerMembership.user.phone,
          }
        : null,
      stats: {
        totalProducts: b._count.products,
        totalSales: b._count.sales,
        totalBranches: b._count.branches,
        revenue,
      },
    };
  });

  const rawRecentSales = await prisma.sale.findMany({
    take: 10,
    orderBy: { createdAt: "desc" },
    include: {
      business: {
        select: {
          name: true,
          businessType: true,
        },
      },
      createdBy: {
        select: {
          name: true,
        },
      },
    },
  });

  const recentActivities: RecentActivityItem[] = rawRecentSales.map((s) => ({
    id: s.id,
    invoiceNumber: s.invoiceNumber,
    businessName: s.business.name,
    businessType: s.business.businessType,
    cashierName: s.createdBy.name,
    total: Number(s.total),
    createdAt: s.createdAt.toISOString(),
  }));

  return (
    <SuperadminDashboardView
      adminEmail={superAdmin.email}
      adminName={superAdmin.name}
      businesses={businesses}
      recentActivities={recentActivities}
    />
  );
}
