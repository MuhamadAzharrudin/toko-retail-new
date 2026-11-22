"use server";

import { prisma } from "@/src/lib/prisma";
import { getCurrentBusiness } from "@/src/lib/auth";
import { revalidatePath } from "next/cache";

export async function createCustomerAction(formData: FormData) {
  const current = await getCurrentBusiness();
  if (!current) return { success: false, error: "Sesi tidak valid." };
  const { business } = current;

  const name = formData.get("name")?.toString().trim();
  const phone = formData.get("phone")?.toString().trim() || null;
  const address = formData.get("address")?.toString().trim() || null;
  const tier = formData.get("tier")?.toString() || "REGULAR";

  if (!name) return { success: false, error: "Nama pelanggan wajib diisi." };

  try {
    await prisma.customer.create({
      data: {
        businessId: business.id,
        name,
        phone,
        address,
        tier,
      },
    });

    revalidatePath("/dashboard/customers");
    revalidatePath("/pos");
    return { success: true };
  } catch (err: unknown) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Gagal menambahkan pelanggan.",
    };
  }
}

export async function payCustomerDebtAction(customerId: string, amount: number) {
  const current = await getCurrentBusiness();
  if (!current) return { success: false, error: "Sesi tidak valid." };
  const { business } = current;

  if (amount <= 0) return { success: false, error: "Jumlah pembayaran harus lebih dari 0." };

  try {
    const cust = await prisma.customer.findFirst({
      where: { id: customerId, businessId: business.id },
    });

    if (!cust) return { success: false, error: "Data pelanggan tidak ditemukan." };

    const currentDebt = Number(cust.debtBalance);
    const newDebt = Math.max(0, currentDebt - amount);

    await prisma.customer.update({
      where: { id: cust.id },
      data: {
        debtBalance: newDebt,
      },
    });

    revalidatePath("/dashboard/customers");
    return { success: true, newDebt };
  } catch (err: unknown) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Gagal memproses pembayaran kasbon.",
    };
  }
}
