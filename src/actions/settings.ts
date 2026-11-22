"use server";

import { prisma } from "@/src/lib/prisma";
import { getCurrentBusiness } from "@/src/lib/auth";
import { revalidatePath } from "next/cache";

export async function updateSettingsAction(formData: FormData) {
  const current = await getCurrentBusiness();
  if (!current) return { success: false, error: "Sesi tidak valid." };
  const { business } = current;

  const name = formData.get("name")?.toString().trim();
  const receiptHeader = formData.get("receiptHeader")?.toString().trim() || "";
  const receiptFooter = formData.get("receiptFooter")?.toString().trim() || "";
  const receiptPaperSize = formData.get("receiptPaperSize")?.toString() || "58mm";
  const lowStockThreshold = parseInt(formData.get("lowStockThreshold")?.toString() || "5", 10);
  const enableTax = formData.get("enableTax") === "true";
  const taxRate = parseFloat(formData.get("taxRate")?.toString() || "0");

  if (!name) {
    return { success: false, error: "Nama bisnis wajib diisi." };
  }

  try {
    await prisma.$transaction(async (tx) => {
      await tx.business.update({
        where: { id: business.id },
        data: { name },
      });

      await tx.businessSettings.upsert({
        where: { businessId: business.id },
        create: {
          businessId: business.id,
          receiptHeader,
          receiptFooter,
          receiptPaperSize,
          lowStockThreshold,
          enableTax,
          taxRate,
        },
        update: {
          receiptHeader,
          receiptFooter,
          receiptPaperSize,
          lowStockThreshold,
          enableTax,
          taxRate,
        },
      });
    });

    revalidatePath("/dashboard");
    revalidatePath("/dashboard/settings");
    revalidatePath("/pos");

    return { success: true };
  } catch (err: unknown) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Gagal memperbarui pengaturan.",
    };
  }
}
