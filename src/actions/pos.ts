"use server";

import { prisma } from "@/src/lib/prisma";
import { getCurrentBusiness } from "@/src/lib/auth";
import { PaymentMethod, PaymentStatus, StockMovementType } from "@prisma/client";
import { revalidatePath } from "next/cache";

export interface CartItemInput {
  productId: string;
  variantId?: string;
  name: string;
  sku: string;
  quantity: number;
  unitPrice: number;
  costPrice: number;
}

export interface CheckoutInput {
  items: CartItemInput[];
  customerId?: string;
  discount: number;
  tax: number;
  subtotal: number;
  total: number;
  paymentMethod: PaymentMethod;
  amountPaid: number;
}

export async function processSaleAction(input: CheckoutInput) {
  const current = await getCurrentBusiness();
  if (!current) {
    return { success: false, error: "Sesi tidak valid. Silakan login kembali." };
  }

  const { user, business } = current;

  if (input.items.length === 0) {
    return { success: false, error: "Keranjang belanja kosong." };
  }

  try {
    // Execute sale in an atomic database transaction
    const result = await prisma.$transaction(async (tx) => {
      // Find default warehouse for stock deduction
      const warehouse = await tx.warehouse.findFirst({
        where: { businessId: business.id, isActive: true },
        orderBy: { isDefault: "desc" },
      });

      if (!warehouse) {
        throw new Error("Gudang default tidak ditemukan untuk bisnis ini.");
      }

      // Generate invoice number
      const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, "");
      const randomSuffix = Math.floor(1000 + Math.random() * 9000);
      const invoiceNumber = `INV-${business.slug.substring(0, 4).toUpperCase()}-${dateStr}-${randomSuffix}`;

      // Create Sale
      const sale = await tx.sale.create({
        data: {
          businessId: business.id,
          customerId: input.customerId || null,
          invoiceNumber,
          subtotal: input.subtotal,
          discount: input.discount,
          tax: input.tax,
          total: input.total,
          paymentStatus: PaymentStatus.PAID,
          createdById: user.id,
          items: {
            create: input.items.map((item) => ({
              productId: item.productId,
              variantId: item.variantId || null,
              productName: item.name,
              sku: item.sku,
              quantity: item.quantity,
              unitPrice: item.unitPrice,
              costPrice: item.costPrice,
              discount: 0,
              subtotal: item.quantity * item.unitPrice,
            })),
          },
          payments: {
            create: {
              businessId: business.id,
              method: input.paymentMethod,
              amount: input.amountPaid,
            },
          },
        },
      });

      // Update inventory and record stock movements
      for (const item of input.items) {
        const inv = await tx.inventory.findFirst({
          where: {
            warehouseId: warehouse.id,
            productId: item.productId,
            variantId: item.variantId || null,
          },
        });

        if (inv) {
          await tx.inventory.update({
            where: { id: inv.id },
            data: {
              quantity: { decrement: item.quantity },
            },
          });
        }

        // Record stock movement
        await tx.inventoryMovement.create({
          data: {
            businessId: business.id,
            warehouseId: warehouse.id,
            productId: item.productId,
            variantId: item.variantId || null,
            type: StockMovementType.SALE,
            quantity: -item.quantity,
            referenceId: sale.id,
            notes: `Penjualan POS ${invoiceNumber}`,
          },
        });
      }

      // If customer exists, update totalSpent and points
      if (input.customerId) {
        await tx.customer.update({
          where: { id: input.customerId },
          data: {
            totalSpent: { increment: input.total },
            points: { increment: Math.floor(input.total / 10000) }, // 1 point per 10k
          },
        });
      }

      return {
        saleId: sale.id,
        invoiceNumber: sale.invoiceNumber,
        total: sale.total,
        change: Math.max(0, input.amountPaid - input.total),
      };
    });

    revalidatePath("/dashboard");
    revalidatePath("/pos");

    return { success: true, data: result };
  } catch (err: unknown) {
    console.error("Sale processing error:", err);
    return {
      success: false,
      error: err instanceof Error ? err.message : "Terjadi kesalahan saat memproses transaksi.",
    };
  }
}
