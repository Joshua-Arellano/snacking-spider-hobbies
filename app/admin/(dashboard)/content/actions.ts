"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { recordAudit } from "@/lib/audit";
import { requireOwner } from "@/lib/auth";
import { isSupabaseAdminConfigured } from "@/lib/env";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import {
  faqSchema,
  galleryItemSchema,
  portfolioProjectSchema,
  postSchema,
  testimonialSchema,
} from "@/lib/validation/content";

function guard() {
  if (!isSupabaseAdminConfigured) {
    redirect("/admin?error=supabase");
  }
}

function value(formData: FormData, key: string) {
  const raw = formData.get(key);
  return raw === null ? undefined : String(raw);
}

export async function saveGalleryItem(formData: FormData) {
  const owner = await requireOwner();
  guard();

  const parsed = galleryItemSchema.safeParse({
    id: value(formData, "id") || undefined,
    title: value(formData, "title"),
    imageUrl: value(formData, "imageUrl"),
    description: value(formData, "description"),
    tags: value(formData, "tags"),
    sortOrder: value(formData, "sortOrder") ?? 0,
    published: formData.get("published") === "on",
  });
  if (!parsed.success) redirect("/admin/content/gallery?error=invalid");

  const { id, imageUrl, sortOrder, ...rest } = parsed.data;
  const data = {
    ...rest,
    image_url: imageUrl,
    sort_order: sortOrder,
  };
  const supabase = createSupabaseAdminClient();
  const query = id
    ? supabase.from("gallery_items").update(data).eq("id", id)
    : supabase.from("gallery_items").insert(data);
  const { error } = await query;
  if (error) redirect("/admin/content/gallery?error=save");

  await recordAudit({
    actor: owner.email,
    action: id ? "update" : "create",
    entity: "gallery_item",
    entityId: id,
    detail: { title: data.title },
  });
  revalidatePath("/admin/content/gallery");
  revalidatePath("/gallery");
  revalidatePath("/");
  redirect("/admin/content/gallery?saved=1");
}

export async function deleteGalleryItem(formData: FormData) {
  const owner = await requireOwner();
  guard();
  const id = value(formData, "id");
  if (!id) redirect("/admin/content/gallery");

  const supabase = createSupabaseAdminClient();
  const { error } = await supabase.from("gallery_items").delete().eq("id", id);
  if (error) redirect("/admin/content/gallery?error=delete");
  await recordAudit({
    actor: owner.email,
    action: "delete",
    entity: "gallery_item",
    entityId: id,
  });
  revalidatePath("/admin/content/gallery");
  revalidatePath("/gallery");
  revalidatePath("/");
  redirect("/admin/content/gallery?deleted=1");
}

export async function savePortfolioProject(formData: FormData) {
  const owner = await requireOwner();
  guard();

  const parsed = portfolioProjectSchema.safeParse({
    id: value(formData, "id") || undefined,
    slug: value(formData, "slug"),
    title: value(formData, "title"),
    summary: value(formData, "summary"),
    body: value(formData, "body"),
    coverImage: value(formData, "coverImage"),
    tags: value(formData, "tags"),
    published: formData.get("published") === "on",
  });
  if (!parsed.success) redirect("/admin/content/portfolio?error=invalid");

  const { id, coverImage, ...rest } = parsed.data;
  const data = { ...rest, cover_image: coverImage ?? null };
  const supabase = createSupabaseAdminClient();
  const query = id
    ? supabase.from("portfolio_projects").update(data).eq("id", id)
    : supabase.from("portfolio_projects").insert(data);
  const { error } = await query;
  if (error) redirect("/admin/content/portfolio?error=save");

  await recordAudit({
    actor: owner.email,
    action: id ? "update" : "create",
    entity: "portfolio_project",
    entityId: id,
    detail: { slug: data.slug },
  });
  revalidatePath("/admin/content/portfolio");
  revalidatePath("/portfolio");
  revalidatePath(`/portfolio/${data.slug}`);
  redirect("/admin/content/portfolio?saved=1");
}

export async function deletePortfolioProject(formData: FormData) {
  const owner = await requireOwner();
  guard();
  const id = value(formData, "id");
  if (!id) redirect("/admin/content/portfolio");

  const supabase = createSupabaseAdminClient();
  const { data: existing } = await supabase
    .from("portfolio_projects")
    .select("slug")
    .eq("id", id)
    .maybeSingle();
  const { error } = await supabase.from("portfolio_projects").delete().eq("id", id);
  if (error) redirect("/admin/content/portfolio?error=delete");
  await recordAudit({
    actor: owner.email,
    action: "delete",
    entity: "portfolio_project",
    entityId: id,
  });
  revalidatePath("/admin/content/portfolio");
  revalidatePath("/portfolio");
  if (existing?.slug) revalidatePath(`/portfolio/${existing.slug}`);
  redirect("/admin/content/portfolio?deleted=1");
}

export async function savePost(formData: FormData) {
  const owner = await requireOwner();
  guard();

  const parsed = postSchema.safeParse({
    id: value(formData, "id") || undefined,
    slug: value(formData, "slug"),
    title: value(formData, "title"),
    body: value(formData, "body"),
    coverImage: value(formData, "coverImage"),
    published: formData.get("published") === "on",
  });
  if (!parsed.success) redirect("/admin/content/posts?error=invalid");

  const { id, coverImage, ...rest } = parsed.data;
  const supabase = createSupabaseAdminClient();

  // Keep the original publish date when editing, unpublishing or republishing.
  const existing = id
    ? await supabase.from("posts").select("published_at").eq("id", id).maybeSingle()
    : null;
  const previous = (existing?.data?.published_at as string | null | undefined) ?? null;
  const publishedAt = rest.published
    ? previous ?? new Date().toISOString()
    : previous;

  const data = {
    ...rest,
    cover_image: coverImage ?? null,
    published_at: publishedAt,
  };
  const query = id
    ? supabase.from("posts").update(data).eq("id", id)
    : supabase.from("posts").insert(data);
  const { error } = await query;
  if (error) redirect("/admin/content/posts?error=save");

  await recordAudit({
    actor: owner.email,
    action: id ? "update" : "create",
    entity: "post",
    entityId: id,
    detail: { slug: data.slug },
  });
  revalidatePath("/admin/content/posts");
  revalidatePath("/blog");
  revalidatePath(`/blog/${data.slug}`);
  redirect("/admin/content/posts?saved=1");
}

export async function deletePost(formData: FormData) {
  const owner = await requireOwner();
  guard();
  const id = value(formData, "id");
  if (!id) redirect("/admin/content/posts");

  const supabase = createSupabaseAdminClient();
  const { data: existing } = await supabase
    .from("posts")
    .select("slug")
    .eq("id", id)
    .maybeSingle();
  const { error } = await supabase.from("posts").delete().eq("id", id);
  if (error) redirect("/admin/content/posts?error=delete");
  await recordAudit({
    actor: owner.email,
    action: "delete",
    entity: "post",
    entityId: id,
  });
  revalidatePath("/admin/content/posts");
  revalidatePath("/blog");
  if (existing?.slug) revalidatePath(`/blog/${existing.slug}`);
  redirect("/admin/content/posts?deleted=1");
}

export async function saveFaq(formData: FormData) {
  const owner = await requireOwner();
  guard();

  const parsed = faqSchema.safeParse({
    id: value(formData, "id") || undefined,
    question: value(formData, "question"),
    answer: value(formData, "answer"),
    sortOrder: value(formData, "sortOrder") ?? 0,
  });
  if (!parsed.success) redirect("/admin/content/faqs?error=invalid");

  const { id, sortOrder, ...rest } = parsed.data;
  const data = { ...rest, sort_order: sortOrder };
  const supabase = createSupabaseAdminClient();
  const query = id
    ? supabase.from("faqs").update(data).eq("id", id)
    : supabase.from("faqs").insert(data);
  const { error } = await query;
  if (error) redirect("/admin/content/faqs?error=save");

  await recordAudit({
    actor: owner.email,
    action: id ? "update" : "create",
    entity: "faq",
    entityId: id,
    detail: { question: data.question },
  });
  revalidatePath("/admin/content/faqs");
  revalidatePath("/faq");
  redirect("/admin/content/faqs?saved=1");
}

export async function deleteFaq(formData: FormData) {
  const owner = await requireOwner();
  guard();
  const id = value(formData, "id");
  if (!id) redirect("/admin/content/faqs");

  const supabase = createSupabaseAdminClient();
  const { error } = await supabase.from("faqs").delete().eq("id", id);
  if (error) redirect("/admin/content/faqs?error=delete");
  await recordAudit({
    actor: owner.email,
    action: "delete",
    entity: "faq",
    entityId: id,
  });
  revalidatePath("/admin/content/faqs");
  revalidatePath("/faq");
  redirect("/admin/content/faqs?deleted=1");
}

export async function saveTestimonial(formData: FormData) {
  const owner = await requireOwner();
  guard();

  const parsed = testimonialSchema.safeParse({
    id: value(formData, "id") || undefined,
    author: value(formData, "author"),
    quote: value(formData, "quote"),
    avatarUrl: value(formData, "avatarUrl"),
    published: formData.get("published") === "on",
  });
  if (!parsed.success) redirect("/admin/content/testimonials?error=invalid");

  const { id, avatarUrl, ...rest } = parsed.data;
  const data = { ...rest, avatar_url: avatarUrl ?? null };
  const supabase = createSupabaseAdminClient();
  const query = id
    ? supabase.from("testimonials").update(data).eq("id", id)
    : supabase.from("testimonials").insert(data);
  const { error } = await query;
  if (error) redirect("/admin/content/testimonials?error=save");

  await recordAudit({
    actor: owner.email,
    action: id ? "update" : "create",
    entity: "testimonial",
    entityId: id,
    detail: { author: data.author },
  });
  revalidatePath("/admin/content/testimonials");
  revalidatePath("/testimonials");
  redirect("/admin/content/testimonials?saved=1");
}

export async function deleteTestimonial(formData: FormData) {
  const owner = await requireOwner();
  guard();
  const id = value(formData, "id");
  if (!id) redirect("/admin/content/testimonials");

  const supabase = createSupabaseAdminClient();
  const { error } = await supabase.from("testimonials").delete().eq("id", id);
  if (error) redirect("/admin/content/testimonials?error=delete");
  await recordAudit({
    actor: owner.email,
    action: "delete",
    entity: "testimonial",
    entityId: id,
  });
  revalidatePath("/admin/content/testimonials");
  revalidatePath("/testimonials");
  redirect("/admin/content/testimonials?deleted=1");
}
