"use server";

import { prisma } from "@/src/lib/prisma";
import { getCurrentBusiness } from "@/src/lib/auth";
import { revalidatePath } from "next/cache";

export async function createExpenseAction(formData: FormData) {
  const current = await getCurrentBusiness();
  if (!current) return { success: false, error: "Sesi tidak valid." };
  const { business } = current;

  const category = formData.get("category")?.toString().trim();
  const amount = parseFloat(formData.get("amount")?.toString() || "0");
  const description = formData.get("description")?.toString().trim() || null;
  const dateRaw = formData.get("date")?.toString();

  if (!category || amount <= 0) {
    return { success: false, error: "Kategori dan nominal pengeluaran wajib diisi dengan benar." };
  }

  const date = dateRaw ? new Date(dateRaw) : new Date();

  try {
    await prisma.expense.create({
      data: {
        businessId: business.id,
        category,
        amount,
        description,
        date,
      },
    });

    revalidatePath("/dashboard/expenses");
    revalidatePath("/dashboard");
    revalidatePath("/dashboard/reports");

    return { success: true };
  } catch (err: unknown) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Gagal mencatat pengeluaran.",
    };
  }
}

export async function deleteExpenseAction(id: string) {
  const current = await getCurrentBusiness();
  if (!current) return { success: false, error: "Sesi tidak valid." };
  const { business } = current;

  try {
    await prisma.expense.deleteMany({
      where: {
        id,
        businessId: business.id,
      },
    });

    revalidatePath("/dashboard/expenses");
    revalidatePath("/dashboard");
    revalidatePath("/dashboard/reports");

    return { success: true };
  } catch (err: unknown) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Gagal menghapus pengeluaran.",
    };
  }
}
