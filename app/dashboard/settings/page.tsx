import { getCurrentBusiness } from "@/src/lib/auth";
import { redirect } from "next/navigation";
import SettingsManagerView from "@/src/components/settings/SettingsManagerView";

export default async function SettingsPage() {
  const current = await getCurrentBusiness();
  if (!current) redirect("/login");

  const { business } = current;

  return (
    <SettingsManagerView
      business={{
        id: business.id,
        name: business.name,
        businessType: business.businessType,
        currency: business.currency,
        timezone: business.timezone,
        settings: business.settings
          ? {
              receiptHeader: business.settings.receiptHeader,
              receiptFooter: business.settings.receiptFooter,
              receiptPaperSize: business.settings.receiptPaperSize || "58mm",
              lowStockThreshold: business.settings.lowStockThreshold,
              enableTax: business.settings.enableTax,
              taxRate: Number(business.settings.taxRate),
            }
          : null,
      }}
    />
  );
}
