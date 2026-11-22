import { getCurrentBusiness, getCurrentUser } from "@/src/lib/auth";
import { redirect } from "next/navigation";
import DashboardLayoutClient from "@/src/components/dashboard/DashboardLayoutClient";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const current = await getCurrentBusiness();

  if (!current) {
    const user = await getCurrentUser();
    if (user?.isSuperAdmin) {
      redirect("/admin");
    }
    redirect("/login");
  }

  const { user, business, allBusinesses } = current;
  const isTrial = business.subscriptionStatus === "TRIAL";
  const isTrialExpired = Boolean(
    isTrial &&
      business.trialEndsAt &&
      new Date(business.trialEndsAt).getTime() < Date.now()
  );
  const remainingTrialDays = business.trialEndsAt
    ? Math.max(
        0,
        Math.ceil(
          (new Date(business.trialEndsAt).getTime() - Date.now()) /
            (1000 * 60 * 60 * 24)
        )
      )
    : 7;

  return (
    <DashboardLayoutClient
      user={{
        id: user.id,
        name: user.name,
        email: user.email,
        isSuperAdmin: user.isSuperAdmin,
      }}
      business={{
        id: business.id,
        name: business.name,
        slug: business.slug,
        businessType: business.businessType,
        subscriptionStatus: business.subscriptionStatus,
        trialEndsAt: business.trialEndsAt
          ? business.trialEndsAt.toISOString()
          : null,
      }}
      allBusinesses={allBusinesses.map((b) => ({
        id: b.id,
        name: b.name,
        businessType: b.businessType,
      }))}
      isTrial={isTrial}
      isTrialExpired={isTrialExpired}
      remainingTrialDays={remainingTrialDays}
    >
      {children}
    </DashboardLayoutClient>
  );
}
