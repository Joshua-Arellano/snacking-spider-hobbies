import type { MetadataRoute } from "next";
import { getPosts, getPortfolioProjects } from "@/lib/content";
import { getProducts } from "@/lib/shopify/products";
import { absoluteUrl } from "@/lib/utils";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes = [
    "",
    "/shop",
    "/commissions",
    "/portfolio",
    "/gallery",
    "/blog",
    "/about",
    "/faq",
    "/testimonials",
    "/donate",
    "/contact",
    "/policies/shipping",
    "/policies/returns",
    "/policies/privacy",
  ].map((path) => ({
    url: absoluteUrl(path),
    lastModified: new Date(),
    changeFrequency: "weekly" as const,
    priority: path === "" ? 1 : 0.7,
  }));

  const [products, projects, posts] = await Promise.all([
    getProducts({ first: 250 }).catch(() => []),
    getPortfolioProjects().catch(() => []),
    getPosts().catch(() => []),
  ]);

  const productRoutes = products.map((product) => ({
    url: absoluteUrl(`/shop/${product.handle}`),
    lastModified: new Date(product.updatedAt),
    changeFrequency: "weekly" as const,
    priority: 0.8,
  }));

  const projectRoutes = projects.map((project) => ({
    url: absoluteUrl(`/portfolio/${project.slug}`),
    lastModified: new Date(project.created_at),
    changeFrequency: "monthly" as const,
    priority: 0.6,
  }));

  const postRoutes = posts.map((post) => ({
    url: absoluteUrl(`/blog/${post.slug}`),
    lastModified: new Date(post.published_at ?? post.created_at),
    changeFrequency: "monthly" as const,
    priority: 0.6,
  }));

  return [...staticRoutes, ...productRoutes, ...projectRoutes, ...postRoutes];
}
