import type { MetadataRoute } from "next";
import { BLOG_POSTS, PRODUCTS } from "@/data/catalog";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL ?? "https://profxraja.in";

  const staticRoutes = [
    "",
    "/products",
    "/resources",
    "/blog",
    "/about",
    "/testimonials",
    "/contact",
    "/legal/terms",
    "/legal/privacy",
    "/legal/refund",
    "/legal/risk-disclosure",
    "/legal/content-usage",
  ].map((route) => ({
    url: `${baseUrl}${route}`,
    changeFrequency: "weekly" as const,
    priority: route === "" ? 1.0 : 0.8,
  }));

  const productRoutes = PRODUCTS.map((p) => ({
    url: `${baseUrl}/products/${p.slug}`,
    changeFrequency: "weekly" as const,
    priority: 0.9,
  }));

  const blogRoutes = BLOG_POSTS.map((post) => ({
    url: `${baseUrl}/blog/${post.slug}`,
    changeFrequency: "monthly" as const,
    priority: 0.7,
  }));

  return [...staticRoutes, ...productRoutes, ...blogRoutes];
}
