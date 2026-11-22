"use server";

import { prisma } from "@/src/lib/prisma";
import { getCurrentBusiness } from "@/src/lib/auth";
import { StockMovementType } from "@prisma/client";
import { revalidatePath } from "next/cache";

// -----------------------------------------------------------------------------
// STOCK IN: Pencatatan Barang Masuk / Restok Cepat
// -----------------------------------------------------------------------------
export async function recordStockInAction(formData: FormData) {
  const current = await getCurrentBusiness();
  if (!current) return { success: false, error: "Sesi tidak valid." };
  const { business } = current;

  const productId = formData.get("productId")?.toString();
  const quantity = parseInt(formData.get("quantity")?.toString() || "0", 10);
  const buyPriceRaw = formData.get("buyPrice")?.toString();
  const supplierId = formData.get("supplierId")?.toString() || null;
  const customNotes = formData.get("notes")?.toString()?.trim() || "";

  if (!productId || quantity <= 0) {
    return { success: false, error: "Pilih produk dan masukkan jumlah stok masuk yang valid." };
  }

  try {
    // Resolve warehouse (main warehouse)
    const warehouse = await prisma.warehouse.findFirst({
      where: { businessId: business.id },
      orderBy: { isDefault: "desc" },
    });

    if (!warehouse) {
      return { success: false, error: "Gudang/toko utama tidak ditemukan." };
    }

    let supplierName = "";
    if (supplierId) {
      const sup = await prisma.supplier.findUnique({
        where: { id: supplierId },
        select: { name: true },
      });
      if (sup) supplierName = ` • Supplier: ${sup.name}`;
    }

    const noteText = `[Restok Masuk] +${quantity} unit${supplierName}${customNotes ? ` • Catatan: ${customNotes}` : ""}`;

    await prisma.$transaction(async (tx) => {
      // 1. Update Product buy price if provided
      if (buyPriceRaw && parseFloat(buyPriceRaw) > 0) {
        await tx.product.update({
          where: { id: productId },
          data: { buyPrice: parseFloat(buyPriceRaw) },
        });
      }

      // 2. Increment stock in warehouse inventory
      const existingInv = await tx.inventory.findFirst({
        where: { warehouseId: warehouse.id, productId },
      });

      if (existingInv) {
        await tx.inventory.update({
          where: { id: existingInv.id },
          data: { quantity: { increment: quantity } },
        });
      } else {
        await tx.inventory.create({
          data: {
            businessId: business.id,
            warehouseId: warehouse.id,
            productId,
            quantity,
          },
        });
      }

      // 3. Record Inventory Movement
      await tx.inventoryMovement.create({
        data: {
          businessId: business.id,
          warehouseId: warehouse.id,
          productId,
          type: StockMovementType.STOCK_IN || ("STOCK_IN" as StockMovementType) || StockMovementType.PURCHASE,
          quantity,
          referenceId: supplierId || null,
          notes: noteText,
        },
      });
    });

    revalidatePath("/dashboard/stock-in");
    revalidatePath("/dashboard/products");
    revalidatePath("/dashboard");
    revalidatePath("/pos");

    return { success: true };
  } catch (err: unknown) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Gagal mencatat stok masuk.",
    };
  }
}

// -----------------------------------------------------------------------------
// STOCK OUT: Barang Keluar / Rusak / Kadaluarsa / Dipakai Sendiri
// -----------------------------------------------------------------------------
export async function recordStockOutAction(formData: FormData) {
  const current = await getCurrentBusiness();
  if (!current) return { success: false, error: "Sesi tidak valid." };
  const { business } = current;

  const productId = formData.get("productId")?.toString();
  const quantity = parseInt(formData.get("quantity")?.toString() || "0", 10);
  const reason = formData.get("reason")?.toString() || "Rusak"; // Rusak, Kadaluarsa, Dipakai, Hilang, Penyesuaian, Retur
  const customNotes = formData.get("notes")?.toString()?.trim() || "";

  if (!productId || quantity <= 0) {
    return { success: false, error: "Pilih produk dan masukkan jumlah barang keluar yang valid." };
  }

  try {
    const warehouse = await prisma.warehouse.findFirst({
      where: { businessId: business.id },
      orderBy: { isDefault: "desc" },
    });

    if (!warehouse) {
      return { success: false, error: "Gudang/toko utama tidak ditemukan." };
    }

    const inv = await prisma.inventory.findFirst({
      where: { warehouseId: warehouse.id, productId },
    });

    if (!inv || inv.quantity < quantity) {
      return {
        success: false,
        error: `Stok saat ini (${inv?.quantity || 0}) tidak mencukupi untuk pengurangan ${quantity} unit.`,
      };
    }

    const noteText = `[Barang Keluar: ${reason}] -${quantity} unit${customNotes ? ` • ${customNotes}` : ""}`;
    const movType =
      reason === "Rusak"
        ? StockMovementType.DAMAGE
        : reason === "Retur"
        ? StockMovementType.RETURN
        : StockMovementType.STOCK_OUT || ("STOCK_OUT" as StockMovementType) || StockMovementType.DAMAGE;

    await prisma.$transaction(async (tx) => {
      // 1. Decrement inventory
      await tx.inventory.update({
        where: { id: inv.id },
        data: { quantity: { decrement: quantity } },
      });

      // 2. Record movement
      await tx.inventoryMovement.create({
        data: {
          businessId: business.id,
          warehouseId: warehouse.id,
          productId,
          type: movType,
          quantity: -quantity,
          notes: noteText,
        },
      });
    });

    revalidatePath("/dashboard/stock-out");
    revalidatePath("/dashboard/products");
    revalidatePath("/dashboard");
    revalidatePath("/pos");

    return { success: true };
  } catch (err: unknown) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Gagal mencatat stok keluar.",
    };
  }
}

// -----------------------------------------------------------------------------
// KATEGORI PRODUK
// -----------------------------------------------------------------------------
export async function createCategoryAction(formData: FormData) {
  const current = await getCurrentBusiness();
  if (!current) return { success: false, error: "Sesi tidak valid." };
  const { business } = current;

  const name = formData.get("name")?.toString().trim();
  const description = formData.get("description")?.toString().trim() || null;
  const color = formData.get("color")?.toString().trim() || "#00a4f4";

  if (!name) return { success: false, error: "Nama kategori wajib diisi." };

  const slug = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)+/g, "") + "-" + Math.random().toString(36).substring(2, 5);

  try {
    await prisma.productCategory.create({
      data: {
        businessId: business.id,
        name,
        slug,
        description,
        color,
      },
    });

    revalidatePath("/dashboard/categories");
    revalidatePath("/dashboard/products");
    revalidatePath("/pos");

    return { success: true };
  } catch (err: unknown) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Gagal menambahkan kategori.",
    };
  }
}

export async function updateCategoryAction(categoryId: string, formData: FormData) {
  const current = await getCurrentBusiness();
  if (!current) return { success: false, error: "Sesi tidak valid." };
  const { business } = current;

  const name = formData.get("name")?.toString().trim();
  const description = formData.get("description")?.toString().trim() || null;
  const color = formData.get("color")?.toString().trim() || "#00a4f4";

  if (!name) return { success: false, error: "Nama kategori wajib diisi." };

  try {
    await prisma.productCategory.update({
      where: { id: categoryId, businessId: business.id },
      data: {
        name,
        description,
        color,
      },
    });

    revalidatePath("/dashboard/categories");
    revalidatePath("/dashboard/products");
    revalidatePath("/pos");

    return { success: true };
  } catch (err: unknown) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Gagal memperbarui kategori.",
    };
  }
}

export async function deleteCategoryAction(categoryId: string) {
  const current = await getCurrentBusiness();
  if (!current) return { success: false, error: "Sesi tidak valid." };
  const { business } = current;

  try {
    await prisma.productCategory.delete({
      where: { id: categoryId, businessId: business.id },
    });

    revalidatePath("/dashboard/categories");
    revalidatePath("/dashboard/products");
    revalidatePath("/pos");

    return { success: true };
  } catch (err: unknown) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Gagal menghapus kategori.",
    };
  }
}

// -----------------------------------------------------------------------------
// SUPPLIER ACTIONS (UPDATE & DELETE)
// -----------------------------------------------------------------------------
export async function updateSupplierAction(supplierId: string, formData: FormData) {
  const current = await getCurrentBusiness();
  if (!current) return { success: false, error: "Sesi tidak valid." };
  const { business } = current;

  const name = formData.get("name")?.toString().trim();
  const contactPerson = formData.get("contactPerson")?.toString().trim() || null;
  const phone = formData.get("phone")?.toString().trim() || null;
  const email = formData.get("email")?.toString().trim() || null;
  const address = formData.get("address")?.toString().trim() || null;

  if (!name) return { success: false, error: "Nama supplier wajib diisi." };

  try {
    await prisma.supplier.update({
      where: { id: supplierId, businessId: business.id },
      data: {
        name,
        contactPerson,
        phone,
        email,
        address,
      },
    });

    revalidatePath("/dashboard/suppliers");
    revalidatePath("/dashboard/purchasing");

    return { success: true };
  } catch (err: unknown) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Gagal memperbarui data supplier.",
    };
  }
}

export async function deleteSupplierAction(supplierId: string) {
  const current = await getCurrentBusiness();
  if (!current) return { success: false, error: "Sesi tidak valid." };
  const { business } = current;

  try {
    await prisma.supplier.delete({
      where: { id: supplierId, businessId: business.id },
    });

    revalidatePath("/dashboard/suppliers");
    revalidatePath("/dashboard/purchasing");

    return { success: true };
  } catch (err: unknown) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Gagal menghapus supplier. Pastikan tidak ada transaksi PO terkait.",
    };
  }
}
