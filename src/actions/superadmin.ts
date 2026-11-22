"use server";

import { prisma } from "@/src/lib/prisma";
import { requireSuperAdmin, setSession } from "@/src/lib/auth";
import { SubscriptionStatus } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import bcrypt from "bcryptjs";

export async function resetUserPasswordAction(userId: string, newPassword?: string) {
  await requireSuperAdmin();

  if (!userId) {
    return { success: false, error: "User ID wajib diisi." };
  }

  const pwd = (newPassword && newPassword.trim().length >= 6) ? newPassword.trim() : "password123";
  const passwordHash = await bcrypt.hash(pwd, 10);

  try {
    await prisma.user.update({
      where: { id: userId },
      data: { passwordHash },
    });

    revalidatePath("/admin");
    return { success: true, newPassword: pwd };
  } catch (err: unknown) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Gagal mereset password pengguna.",
    };
  }
}

export async function impersonateBusinessAction(businessId: string) {
  const superAdmin = await requireSuperAdmin();
  await setSession(superAdmin.id, businessId);
  redirect("/dashboard");
}

export async function activateBusinessAction(businessId: string, durationMonths = 12) {
  await requireSuperAdmin();

  try {
    const subscriptionEndsAt = new Date();
    subscriptionEndsAt.setMonth(subscriptionEndsAt.getMonth() + durationMonths);

    await prisma.business.update({
      where: { id: businessId },
      data: {
        subscriptionStatus: SubscriptionStatus.ACTIVE,
        isActive: true,
        subscriptionEndsAt,
      },
    });

    revalidatePath("/admin");
    return { success: true };
  } catch (err: unknown) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Gagal mengaktifkan langganan toko.",
    };
  }
}

export async function deactivateBusinessAction(businessId: string) {
  await requireSuperAdmin();

  try {
    await prisma.business.update({
      where: { id: businessId },
      data: {
        subscriptionStatus: SubscriptionStatus.SUSPENDED,
        isActive: false,
      },
    });

    revalidatePath("/admin");
    return { success: true };
  } catch (err: unknown) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Gagal menonaktifkan akun toko.",
    };
  }
}

export async function extendTrialAction(businessId: string, daysToAdd: number) {
  await requireSuperAdmin();

  try {
    const existing = await prisma.business.findUnique({
      where: { id: businessId },
      select: { trialEndsAt: true },
    });

    const baseDate = existing?.trialEndsAt && existing.trialEndsAt > new Date()
      ? new Date(existing.trialEndsAt)
      : new Date();

    baseDate.setDate(baseDate.getDate() + daysToAdd);

    await prisma.business.update({
      where: { id: businessId },
      data: {
        subscriptionStatus: SubscriptionStatus.TRIAL,
        trialEndsAt: baseDate,
        isActive: true,
      },
    });

    revalidatePath("/admin");
    return { success: true };
  } catch (err: unknown) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Gagal memperpanjang masa trial.",
    };
  }
}

export async function setCustomTrialDateAction(businessId: string, customDate: string) {
  await requireSuperAdmin();

  try {
    const trialEndsAt = new Date(customDate);

    await prisma.business.update({
      where: { id: businessId },
      data: {
        subscriptionStatus: SubscriptionStatus.TRIAL,
        trialEndsAt,
        isActive: true,
      },
    });

    revalidatePath("/admin");
    return { success: true };
  } catch (err: unknown) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Gagal mengatur tanggal trial.",
    };
  }
}

export async function deleteBusinessAction(businessId: string) {
  await requireSuperAdmin();

  try {
    await prisma.business.delete({
      where: { id: businessId },
    });

    revalidatePath("/admin");
    return { success: true };
  } catch (err: unknown) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Gagal menghapus bisnis.",
    };
  }
}
