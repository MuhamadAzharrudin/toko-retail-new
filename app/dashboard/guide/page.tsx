import { getCurrentBusiness } from "@/src/lib/auth";
import { redirect } from "next/navigation";
import UserGuideView from "@/src/components/dashboard/UserGuideView";

export default async function UserGuidePage() {
  const current = await getCurrentBusiness();
  if (!current) redirect("/login");
  const { business } = current;

  return <UserGuideView businessType={business.businessType} />;
}
