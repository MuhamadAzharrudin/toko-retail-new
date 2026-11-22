"use server";

import { prisma } from "@/src/lib/prisma";
import { getCurrentBusiness } from "@/src/lib/auth";
import { StockMovementType, TransferStatus } from "@prisma/client";
import { revalidatePath } from "next/cache";

export async function createStockTransferAction(formData: FormData) {
  const current = await getCurrentBusiness();
  if (!current) return { success: false, error: "Sesi tidak valid." };
  const { user, business } = current;

  const sourceWarehouseId = formData.get("sourceWarehouseId")?.toString();
  const destWarehouseId = formData.get("destWarehouseId")?.toString();
  const productId = formData.get("productId")?.toString();
  const quantity = parseInt(formData.get("quantity")?.toString() || "0", 10);
  const notes = formData.get("notes")?.toString() || "";

  if (!sourceWarehouseId || !destWarehouseId || !productId || quantity <= 0) {
    return { success: false, error: "Mohon isi semua data transfer stok dengan benar." };
  }

  if (sourceWarehouseId === destWarehouseId) {
    return { success: false, error: "Gudang asal dan gudang tujuan tidak boleh sama." };
  }

  try {
    await prisma.$transaction(async (tx) => {
      // Check source stock
      const sourceInv = await tx.inventory.findFirst({
        where: { warehouseId: sourceWarehouseId, productId },
      });

      if (!sourceInv || sourceInv.quantity < quantity) {
        throw new Error(`Stok di gudang asal tidak mencukupi (Tersedia: ${sourceInv?.quantity ?? 0}).`);
      }

      // Generate transfer number
      const transferNumber = `TRF-${Date.now().toString().slice(-6)}`;

      // Create StockTransfer
      const transfer = await tx.stockTransfer.create({
        data: {
          businessId: business.id,
          transferNumber,
          sourceWarehouseId,
          destWarehouseId,
          status: TransferStatus.RECEIVED,
          notes,
          createdById: user.id,
          items: {
            create: {
              productId,
              requestedQty: quantity,
              shippedQty: quantity,
              receivedQty: quantity,
            },
          },
        },
      });

      // Deduct from source warehouse
      await tx.inventory.update({
        where: { id: sourceInv.id },
        data: { quantity: { decrement: quantity } },
      });

      await tx.inventoryMovement.create({
        data: {
          businessId: business.id,
          warehouseId: sourceWarehouseId,
          productId,
          type: StockMovementType.TRANSFER_OUT,
          quantity: -quantity,
          referenceId: transfer.id,
          notes: `Transfer keluar ke gudang tujuan (${transferNumber})`,
        },
      });

      // Upsert into destination warehouse
      const destInv = await tx.inventory.findFirst({
        where: { warehouseId: destWarehouseId, productId },
      });

      if (destInv) {
        await tx.inventory.update({
          where: { id: destInv.id },
          data: { quantity: { increment: quantity } },
        });
      } else {
        await tx.inventory.create({
          data: {
            businessId: business.id,
            warehouseId: destWarehouseId,
            productId,
            quantity,
          },
        });
      }

      await tx.inventoryMovement.create({
        data: {
          businessId: business.id,
          warehouseId: destWarehouseId,
          productId,
          type: StockMovementType.TRANSFER_IN,
          quantity,
          referenceId: transfer.id,
          notes: `Transfer masuk dari gudang asal (${transferNumber})`,
        },
      });
    });

    revalidatePath("/dashboard/warehouses");
    revalidatePath("/dashboard/products");
    revalidatePath("/pos");
    return { success: true };
  } catch (err: unknown) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Gagal memproses transfer stok.",
    };
  }
}
