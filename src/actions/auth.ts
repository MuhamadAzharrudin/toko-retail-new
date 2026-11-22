"use server";

import { prisma } from "@/src/lib/prisma";
import { setSession, clearSession, getSession } from "@/src/lib/auth";
import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { BusinessType, SubscriptionStatus } from "@prisma/client";

export async function loginAction(formData: FormData) {
  const email = formData.get("email")?.toString().trim();
  const password = formData.get("password")?.toString();

  if (!email || !password) {
    return { success: false, error: "Email dan password wajib diisi." };
  }

  const user = await prisma.user.findUnique({
    where: { email },
    include: {
      memberships: {
        take: 1,
      },
    },
  });

  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    return { success: false, error: "Email atau password tidak sesuai." };
  }

  if (user.isSuperAdmin) {
    await setSession(user.id);
    return { success: true, redirectTo: "/admin" };
  }

  const defaultBusinessId = user.memberships[0]?.businessId;
  await setSession(user.id, defaultBusinessId);

  return { success: true, redirectTo: "/dashboard" };
}

export async function demoLoginAction(targetEmail: string) {
  const user = await prisma.user.findUnique({
    where: { email: targetEmail },
    include: {
      memberships: {
        take: 1,
      },
    },
  });

  if (!user) {
    return { success: false, error: "Demo user tidak ditemukan." };
  }

  if (user.isSuperAdmin) {
    await setSession(user.id);
    return { success: true, redirectTo: "/admin" };
  }

  const defaultBusinessId = user.memberships[0]?.businessId;
  await setSession(user.id, defaultBusinessId);

  return { success: true, redirectTo: "/dashboard" };
}

export async function registerAction(formData: FormData) {
  const name = formData.get("name")?.toString().trim();
  const email = formData.get("email")?.toString().trim();
  const phone = formData.get("phone")?.toString().trim();
  const password = formData.get("password")?.toString();
  const businessName = formData.get("businessName")?.toString().trim();
  const businessTypeRaw = formData.get("businessType")?.toString();
  const businessAddress = formData.get("businessAddress")?.toString().trim() || null;
  const businessPhone = formData.get("businessPhone")?.toString().trim() || phone || null;

  if (!name || !email || !password || !businessName || !phone) {
    return { error: "Semua data pendaftaran termasuk nomor telepon wajib diisi." };
  }

  const businessType = businessTypeRaw === "RETAIL" ? BusinessType.RETAIL : BusinessType.STORE;

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    return { error: "Email sudah terdaftar. Silakan login." };
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const slug = businessName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)+/g, "") + "-" + Math.random().toString(36).substring(2, 6);

  // Create User, Business, Default Branch, Default Warehouse, Default Cash Register & Settings in a Transaction
  const result = await prisma.$transaction(async (tx) => {
    const user = await tx.user.create({
      data: {
        name,
        email,
        phone,
        passwordHash,
      },
    });

    const trialEndsAt = new Date();
    trialEndsAt.setDate(trialEndsAt.getDate() + 7);

    const business = await tx.business.create({
      data: {
        name: businessName,
        slug,
        businessType,
        phone: businessPhone,
        address: businessAddress,
        subscriptionStatus: SubscriptionStatus.TRIAL,
        trialEndsAt,
        settings: {
          create: {
            allowNegativeStock: false,
            lowStockThreshold: businessType === BusinessType.RETAIL ? 15 : 5,
            enableTax: businessType === BusinessType.RETAIL,
            taxRate: 11.0,
            posFastMode: businessType === BusinessType.STORE,
            receiptHeader: `${businessName.toUpperCase()}\nSelamat Datang & Selamat Berbelanja`,
            receiptFooter: "Terima kasih atas kunjungan Anda!",
          },
        },
        memberships: {
          create: {
            userId: user.id,
            isOwner: true,
          },
        },
      },
    });

    const branch = await tx.branch.create({
      data: {
        businessId: business.id,
        name: "Cabang Utama",
        code: "BR-01",
        isMain: true,
      },
    });

    await tx.warehouse.create({
      data: {
        businessId: business.id,
        branchId: branch.id,
        name: "Gudang Utama",
        code: "WH-01",
        isDefault: true,
      },
    });

    await tx.cashRegister.create({
      data: {
        businessId: business.id,
        branchId: branch.id,
        name: "Kasir 1",
        code: "POS-01",
      },
    });

    return { user, business };
  });

  await setSession(result.user.id, result.business.id);
  redirect("/dashboard");
}

export async function switchBusinessAction(businessId: string) {
  const session = await getSession();
  if (!session?.userId) redirect("/login");

  // Verify membership
  const membership = await prisma.businessMembership.findUnique({
    where: {
      businessId_userId: {
        businessId,
        userId: session.userId,
      },
    },
  });

  if (!membership) {
    throw new Error("Akses ditolak ke workspace ini.");
  }

  await setSession(session.userId, businessId);
  redirect("/dashboard");
}

export async function logoutAction() {
  await clearSession();
  redirect("/login");
}
