"use server";

import { prisma } from "@/src/lib/prisma";
import { getCurrentBusiness } from "@/src/lib/auth";
import { StockMovementType } from "@prisma/client";
import { revalidatePath } from "next/cache";
import fs from "fs";
import path from "path";

async function handleProductImageUpload(
  formData: FormData,
  currentImage?: string | null
): Promise<string | null> {
  const imageFile = formData.get("imageFile") as File | null;
  const imageUrl = formData.get("imageUrl")?.toString().trim();
  const removeImage = formData.get("removeImage") === "true";

  if (removeImage) return null;

  // Process uploaded image file
  if (imageFile && imageFile.size > 0 && typeof imageFile.arrayBuffer === "function") {
    const bytes = await imageFile.arrayBuffer();
    const buffer = Buffer.from(bytes);

    const uploadDir = path.join(process.cwd(), "public", "uploads", "products");
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }

    let ext = "png";
    const originalName = imageFile.name || "";
    if (originalName.includes(".")) {
      ext = originalName.split(".").pop()?.toLowerCase() || "png";
    }
    if (!["jpg", "jpeg", "png", "webp", "gif", "svg"].includes(ext)) {
      ext = "png";
    }

    const filename = `prod-${Date.now()}-${Math.random().toString(36).substring(2, 7)}.${ext}`;
    const filePath = path.join(uploadDir, filename);
    await fs.promises.writeFile(filePath, buffer);

    return `/uploads/products/${filename}`;
  }

  // Direct image URL or preset selected
  if (imageUrl) {
    return imageUrl;
  }

  return currentImage ?? null;
}

export async function createProductAction(formData: FormData) {
  const current = await getCurrentBusiness();
  if (!current) return { success: false, error: "Sesi tidak valid." };
  const { business } = current;

  const name = formData.get("name")?.toString().trim();
  const categoryId = formData.get("categoryId")?.toString() || null;
  const skuRaw = formData.get("sku")?.toString().trim();
  const barcode = formData.get("barcode")?.toString().trim() || null;
  const buyPrice = parseFloat(formData.get("buyPrice")?.toString() || "0");
  const sellPrice = parseFloat(formData.get("sellPrice")?.toString() || "0");
  const initialStock = parseInt(formData.get("initialStock")?.toString() || "0", 10);
  const unit = formData.get("unit")?.toString().trim() || "pcs";
  const minStockAlert = parseInt(formData.get("minStockAlert")?.toString() || "5", 10);

  if (!name || sellPrice <= 0) {
    return { success: false, error: "Nama produk dan harga jual wajib diisi dengan benar." };
  }

  const sku = skuRaw || `SKU-${Date.now().toString().slice(-6)}`;
  const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-") + "-" + Math.random().toString(36).substring(2, 5);

  try {
    const image = await handleProductImageUpload(formData, null);

    await prisma.$transaction(async (tx) => {
      // Find default warehouse
      const warehouse = await tx.warehouse.findFirst({
        where: { businessId: business.id, isActive: true },
        orderBy: { isDefault: "desc" },
      });

      if (!warehouse) throw new Error("Gudang default tidak ditemukan.");

      const product = await tx.product.create({
        data: {
          businessId: business.id,
          categoryId: categoryId || undefined,
          name,
          slug,
          sku,
          barcode,
          image,
          buyPrice,
          sellPrice,
          unit,
          minStockAlert,
          trackStock: true,
        },
      });

      // Initial stock record
      if (initialStock > 0) {
        await tx.inventory.create({
          data: {
            businessId: business.id,
            warehouseId: warehouse.id,
            productId: product.id,
            quantity: initialStock,
          },
        });

        await tx.inventoryMovement.create({
          data: {
            businessId: business.id,
            warehouseId: warehouse.id,
            productId: product.id,
            type: StockMovementType.PURCHASE,
            quantity: initialStock,
            notes: "Stok awal produk baru",
          },
        });
      }
    });

    revalidatePath("/dashboard/products");
    revalidatePath("/dashboard");
    revalidatePath("/pos");
    return { success: true };
  } catch (err: unknown) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Gagal menambahkan produk.",
    };
  }
}

export async function createCategoryAction(formData: FormData) {
  const current = await getCurrentBusiness();
  if (!current) return { success: false, error: "Sesi tidak valid." };
  const { business } = current;

  const name = formData.get("name")?.toString().trim();
  const color = formData.get("color")?.toString() || "#00a4f4";

  if (!name) return { success: false, error: "Nama kategori wajib diisi." };

  const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-") + "-" + Math.random().toString(36).substring(2, 5);

  try {
    await prisma.productCategory.create({
      data: {
        businessId: business.id,
        name,
        slug,
        color,
      },
    });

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

export async function updateProductAction(formData: FormData) {
  const current = await getCurrentBusiness();
  if (!current) return { success: false, error: "Sesi tidak valid." };
  const { business } = current;

  const id = formData.get("id")?.toString();
  const name = formData.get("name")?.toString().trim();
  const categoryId = formData.get("categoryId")?.toString() || null;
  const sku = formData.get("sku")?.toString().trim();
  const barcode = formData.get("barcode")?.toString().trim() || null;
  const buyPrice = parseFloat(formData.get("buyPrice")?.toString() || "0");
  const sellPrice = parseFloat(formData.get("sellPrice")?.toString() || "0");
  const unit = formData.get("unit")?.toString().trim() || "pcs";
  const minStockAlert = parseInt(formData.get("minStockAlert")?.toString() || "5", 10);
  const stockAdjust = formData.get("stockAdjust") ? parseInt(formData.get("stockAdjust")?.toString() || "0", 10) : null;

  if (!id || !name || sellPrice <= 0) {
    return { success: false, error: "ID, Nama produk, dan harga jual wajib diisi dengan benar." };
  }

  try {
    const existingProduct = await prisma.product.findFirst({
      where: { id, businessId: business.id },
    });
    if (!existingProduct) throw new Error("Produk tidak ditemukan.");

    const image = await handleProductImageUpload(formData, existingProduct.image);

    await prisma.$transaction(async (tx) => {
      await tx.product.update({
        where: { id },
        data: {
          name,
          categoryId: categoryId || null,
          sku: sku || existingProduct.sku,
          barcode,
          image,
          buyPrice,
          sellPrice,
          unit,
          minStockAlert,
        },
      });

      // Stock adjustment if provided
      if (stockAdjust !== null && stockAdjust !== undefined) {
        const warehouse = await tx.warehouse.findFirst({
          where: { businessId: business.id, isActive: true },
          orderBy: { isDefault: "desc" },
        });

        if (warehouse) {
          const inv = await tx.inventory.findFirst({
            where: {
              warehouseId: warehouse.id,
              productId: id,
            },
          });

          const currentQty = inv ? inv.quantity : 0;
          const diff = stockAdjust - currentQty;

          if (diff !== 0) {
            if (inv) {
              await tx.inventory.update({
                where: { id: inv.id },
                data: { quantity: stockAdjust },
              });
            } else {
              await tx.inventory.create({
                data: {
                  businessId: business.id,
                  warehouseId: warehouse.id,
                  productId: id,
                  quantity: stockAdjust,
                },
              });
            }

            await tx.inventoryMovement.create({
              data: {
                businessId: business.id,
                warehouseId: warehouse.id,
                productId: id,
                type: StockMovementType.ADJUSTMENT,
                quantity: diff,
                notes: `Penyesuaian stok manual (${currentQty} -> ${stockAdjust})`,
              },
            });
          }
        }
      }
    });

    revalidatePath("/dashboard/products");
    revalidatePath("/dashboard");
    revalidatePath("/pos");
    return { success: true };
  } catch (err: unknown) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Gagal mengupdate produk.",
    };
  }
}

export async function deleteProductAction(productId: string) {
  const current = await getCurrentBusiness();
  if (!current) return { success: false, error: "Sesi tidak valid." };
  const { business } = current;

  try {
    await prisma.product.deleteMany({
      where: {
        id: productId,
        businessId: business.id,
      },
    });

    revalidatePath("/dashboard/products");
    revalidatePath("/dashboard");
    revalidatePath("/pos");
    return { success: true };
  } catch (err: unknown) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Gagal menghapus produk.",
    };
  }
}
