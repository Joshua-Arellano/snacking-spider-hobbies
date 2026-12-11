import { cache } from "react";
import { isSupabaseConfigured } from "@/lib/env";
import {
  mockFaqs,
  mockGallery,
  mockPortfolio,
  mockPosts,
  mockSettings,
  mockTestimonials,
} from "@/lib/content/mock";
import type {
  Faq,
  GalleryItem,
  Post,
  PortfolioProject,
  SiteSettings,
  Testimonial,
} from "@/lib/content/types";
import { createSupabasePublicClient } from "@/lib/supabase/public";
import { site } from "@/lib/site";

async function load<T>(
  query: PromiseLike<{ data: T[] | null; error: unknown }>,
  fallback: T[],
): Promise<T[]> {
  const { data, error } = await query;
  if (error) {
    console.error("content query failed:", error);
    throw new Error("Could not load content.");
  }
  return data ?? fallback;
}

function client() {
  // Only called after the isSupabaseConfigured guard.
  return createSupabasePublicClient()!;
}

export async function getGalleryItems(): Promise<GalleryItem[]> {
  if (!isSupabaseConfigured) return mockGallery;
  return load(
    client()
      .from("gallery_items")
      .select("*")
      .eq("published", true)
      .order("sort_order", { ascending: true }),
    mockGallery,
  );
}

export async function getPortfolioProjects(): Promise<PortfolioProject[]> {
  if (!isSupabaseConfigured) return mockPortfolio;
  return load(
    client()
      .from("portfolio_projects")
      .select("*")
      .eq("published", true)
      .order("created_at", { ascending: false }),
    mockPortfolio,
  );
}

export async function getPortfolioProject(
  slug: string,
): Promise<PortfolioProject | null> {
  const projects = await getPortfolioProjects();
  return projects.find((project) => project.slug === slug) ?? null;
}

export async function getPosts(): Promise<Post[]> {
  if (!isSupabaseConfigured) return mockPosts;
  return load(
    client()
      .from("posts")
      .select("*")
      .eq("published", true)
      .order("published_at", { ascending: false }),
    mockPosts,
  );
}

export async function getPost(slug: string): Promise<Post | null> {
  const posts = await getPosts();
  return posts.find((post) => post.slug === slug) ?? null;
}

export async function getTestimonials(): Promise<Testimonial[]> {
  if (!isSupabaseConfigured) return mockTestimonials;
  return load(
    client()
      .from("testimonials")
      .select("*")
      .eq("published", true)
      .order("created_at", { ascending: false }),
    mockTestimonials,
  );
}

export async function getFaqs(): Promise<Faq[]> {
  if (!isSupabaseConfigured) return mockFaqs;
  return load(
    client().from("faqs").select("*").order("sort_order", { ascending: true }),
    mockFaqs,
  );
}

/** Neutral defaults for a configured site with no settings row yet. */
export function defaultSiteSettings(): SiteSettings {
  return {
    id: 1,
    title: site.name,
    tagline: "Small-batch amigurumi, made to be kept.",
    donation_note: null,
    contact_email: site.contactEmail,
    socials: {},
  };
}

export const getSiteSettings = cache(async (): Promise<SiteSettings> => {
  if (!isSupabaseConfigured) return mockSettings;

  try {
    const { data, error } = await client()
      .from("site_settings")
      .select("*")
      .eq("id", 1)
      .maybeSingle();

    if (error) throw error;
    return data ? (data as SiteSettings) : defaultSiteSettings();
  } catch (error) {
    console.error("site settings query failed:", error);
    // Settings are site chrome; a transient failure should not 500 every page.
    return defaultSiteSettings();
  }
});
