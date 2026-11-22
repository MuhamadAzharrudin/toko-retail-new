"use server";

import { prisma } from "@/src/lib/prisma";
import { getCurrentBusiness } from "@/src/lib/auth";
import { ShiftStatus } from "@prisma/client";
import { revalidatePath } from "next/cache";

export async function openShiftAction(formData: FormData) {
  const current = await getCurrentBusiness();
  if (!current) return { success: false, error: "Sesi tidak valid." };
  const { user, business } = current;

  const cashRegisterId = formData.get("cashRegisterId")?.toString();
  const startingCash = parseFloat(formData.get("startingCash")?.toString() || "0");

  if (!cashRegisterId) return { success: false, error: "Pilih terminal register POS." };

  try {
    // Check if cashier already has an open shift in this register
    const active = await prisma.cashierShift.findFirst({
      where: {
        businessId: business.id,
        cashierId: user.id,
        status: ShiftStatus.OPEN,
      },
    });

    if (active) {
      return { success: false, error: "Anda masih memiliki shift yang berstatus OPEN." };
    }

    await prisma.cashierShift.create({
      data: {
        businessId: business.id,
        cashRegisterId,
        cashierId: user.id,
        startingCash,
        expectedCash: startingCash,
        status: ShiftStatus.OPEN,
      },
    });

    revalidatePath("/dashboard/shifts");
    revalidatePath("/pos");
    return { success: true };
  } catch (err: unknown) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Gagal membuka shift kasir.",
    };
  }
}

export async function closeShiftAction(shiftId: string, actualCash: number, notes?: string) {
  const current = await getCurrentBusiness();
  if (!current) return { success: false, error: "Sesi tidak valid." };

  try {
    const shift = await prisma.cashierShift.findUnique({
      where: { id: shiftId },
      include: {
        sales: {
          include: { payments: true },
        },
      },
    });

    if (!shift || shift.status === ShiftStatus.CLOSED) {
      return { success: false, error: "Shift tidak ditemukan atau sudah ditutup." };
    }

    // Calculate cash sales
    const cashSales = shift.sales.reduce((sum, s) => {
      const cashPayments = s.payments.filter((p) => p.method === "CASH");
      return sum + cashPayments.reduce((pSum, p) => pSum + Number(p.amount), 0);
    }, 0);

    const nonCashSales = shift.sales.reduce((sum, s) => {
      const nonCash = s.payments.filter((p) => p.method !== "CASH");
      return sum + nonCash.reduce((pSum, p) => pSum + Number(p.amount), 0);
    }, 0);

    const expectedCash = Number(shift.startingCash) + cashSales;
    const cashDifference = actualCash - expectedCash;

    await prisma.cashierShift.update({
      where: { id: shift.id },
      data: {
        endTime: new Date(),
        actualCash,
        expectedCash,
        cashDifference,
        totalSales: cashSales + nonCashSales,
        totalCash: cashSales,
        totalNonCash: nonCashSales,
        status: ShiftStatus.CLOSED,
        notes,
      },
    });

    revalidatePath("/dashboard/shifts");
    revalidatePath("/pos");
    return { success: true };
  } catch (err: unknown) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Gagal menutup shift kasir.",
    };
  }
}
