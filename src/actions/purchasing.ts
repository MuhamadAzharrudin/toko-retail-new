"use server";

import { prisma } from "@/src/lib/prisma";
import { getCurrentBusiness } from "@/src/lib/auth";
import { PurchaseStatus, StockMovementType } from "@prisma/client";
import { revalidatePath } from "next/cache";

export async function createSupplierAction(formData: FormData) {
  const current = await getCurrentBusiness();
  if (!current) return { success: false, error: "Sesi tidak valid." };
  const { business } = current;

  const name = formData.get("name")?.toString().trim();
  const contactPerson = formData.get("contactPerson")?.toString().trim() || null;
  const phone = formData.get("phone")?.toString().trim() || null;
  const address = formData.get("address")?.toString().trim() || null;

  if (!name) return { success: false, error: "Nama supplier wajib diisi." };

  const code = `SUP-${name.substring(0, 3).toUpperCase()}-${Math.floor(100 + Math.random() * 900)}`;

  try {
    await prisma.supplier.create({
      data: {
        businessId: business.id,
        name,
        code,
        contactPerson,
        phone,
        address,
      },
    });

    revalidatePath("/dashboard/purchasing");
    return { success: true };
  } catch (err: unknown) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Gagal menambahkan supplier.",
    };
  }
}

export async function createPurchaseOrderAction(formData: FormData) {
  const current = await getCurrentBusiness();
  if (!current) return { success: false, error: "Sesi tidak valid." };
  const { user, business } = current;

  const supplierId = formData.get("supplierId")?.toString();
  const warehouseId = formData.get("warehouseId")?.toString();
  const productId = formData.get("productId")?.toString();
  const quantity = parseInt(formData.get("quantity")?.toString() || "0", 10);
  const unitPrice = parseFloat(formData.get("unitPrice")?.toString() || "0");
  const notes = formData.get("notes")?.toString() || "";

  if (!supplierId || !warehouseId || !productId || quantity <= 0 || unitPrice <= 0) {
    return { success: false, error: "Mohon isi semua data purchase order dengan benar." };
  }

  const subtotal = quantity * unitPrice;
  const poNumber = `PO-${Date.now().toString().slice(-6)}`;

  try {
    await prisma.$transaction(async (tx) => {
      const po = await tx.purchaseOrder.create({
        data: {
          businessId: business.id,
          supplierId,
          warehouseId,
          poNumber,
          status: PurchaseStatus.RECEIVED,
          totalAmount: subtotal,
          notes,
          createdById: user.id,
          items: {
            create: {
              productId,
              quantity,
              receivedQty: quantity,
              unitPrice,
              subtotal,
            },
          },
        },
      });

      // Add stock to target warehouse
      const inv = await tx.inventory.findFirst({
        where: { warehouseId, productId },
      });

      if (inv) {
        await tx.inventory.update({
          where: { id: inv.id },
          data: { quantity: { increment: quantity } },
        });
      } else {
        await tx.inventory.create({
          data: {
            businessId: business.id,
            warehouseId,
            productId,
            quantity,
          },
        });
      }

      await tx.inventoryMovement.create({
        data: {
          businessId: business.id,
          warehouseId,
          productId,
          type: StockMovementType.PURCHASE,
          quantity,
          referenceId: po.id,
          notes: `Penerimaan barang dari PO ${poNumber}`,
        },
      });
    });

    revalidatePath("/dashboard/purchasing");
    revalidatePath("/dashboard/products");
    revalidatePath("/pos");
    return { success: true };
  } catch (err: unknown) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Gagal membuat purchase order.",
    };
  }
}
