"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireOwner } from "@/lib/auth";
import { recordAudit } from "@/lib/audit";
import { isShopifyAdminConfigured } from "@/lib/env";
import {
  createAdminProduct,
  deleteAdminProduct,
  listAdminProducts,
  updateAdminProduct,
} from "@/lib/shopify/admin-products";

function parseTags(value: FormDataEntryValue | null): string[] {
  return String(value ?? "")
    .split(",")
    .map((tag) => tag.trim())
    .filter(Boolean);
}

export async function saveListing(formData: FormData) {
  const owner = await requireOwner();

  if (!isShopifyAdminConfigured) {
    redirect("/admin/listings?error=shopify");
  }

  const id = String(formData.get("id") ?? "").trim();
  const title = String(formData.get("title") ?? "").trim();
  const descriptionHtml = String(formData.get("descriptionHtml") ?? "").trim();
  const productType = String(formData.get("productType") ?? "").trim();
  const tags = parseTags(formData.get("tags"));
  const status = formData.get("status") === "ACTIVE" ? "ACTIVE" : "DRAFT";
  const priceValue = String(formData.get("price") ?? "").trim();
  const parsedPrice = priceValue ? Number.parseFloat(priceValue) : undefined;
  const price =
    parsedPrice !== undefined && Number.isFinite(parsedPrice) && parsedPrice >= 0
      ? parsedPrice
      : undefined;

  if (!title) redirect("/admin/listings?error=title");
  if (priceValue && price === undefined) {
    redirect("/admin/listings?error=price");
  }

  let handle: string | null = null;

  try {
    if (id) {
      handle = await updateAdminProduct(id, {
        title,
        descriptionHtml,
        productType,
        tags,
        status,
        price,
      });
      await recordAudit({
        actor: owner.email,
        action: "update",
        entity: "shopify_product",
        entityId: id,
        detail: { title, status },
      });
    } else {
      const product = await createAdminProduct({
        title,
        descriptionHtml,
        productType,
        tags,
        status,
        price,
      });
      handle = product.handle;
      await recordAudit({
        actor: owner.email,
        action: "create",
        entity: "shopify_product",
        entityId: product.id,
        detail: { title, status },
      });
    }
  } catch (error) {
    console.error("saveListing failed:", error);
    redirect("/admin/listings?error=shopify");
  }

  revalidatePath("/admin/listings");
  revalidatePath("/shop");
  if (handle) revalidatePath(`/shop/${handle}`);
  redirect("/admin/listings?saved=1");
}

export async function deleteListing(formData: FormData) {
  const owner = await requireOwner();
  const id = String(formData.get("id") ?? "").trim();
  if (!id) redirect("/admin/listings");

  if (!isShopifyAdminConfigured) {
    redirect("/admin/listings?error=shopify");
  }

  let handle: string | null = null;

  try {
    const products = await listAdminProducts();
    handle = products.find((product) => product.id === id)?.handle ?? null;
    await deleteAdminProduct(id);
    await recordAudit({
      actor: owner.email,
      action: "delete",
      entity: "shopify_product",
      entityId: id,
    });
  } catch (error) {
    console.error("deleteListing failed:", error);
    redirect("/admin/listings?error=shopify");
  }

  revalidatePath("/admin/listings");
  revalidatePath("/shop");
  if (handle) revalidatePath(`/shop/${handle}`);
  redirect("/admin/listings?deleted=1");
}
