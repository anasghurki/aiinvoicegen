import { BLOG_POSTS } from "@/lib/blogPosts";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://invoicegen.app";

export default function sitemap() {
  const staticRoutes = [
    "",
    "/invoice-generator",
    "/ai-invoice-generator",
    "/templates",
    "/features",
    "/about",
    "/contact",
    "/faq",
    "/blog",
    "/privacy",
    "/terms",
    "/cookies",
    "/disclaimer",
  ].map((route) => ({
    url: `${SITE_URL}${route}`,
    lastModified: new Date(),
    changeFrequency: route === "" || route === "/blog" ? "weekly" : "monthly",
    priority: route === "" ? 1.0 : route.includes("generator") || route === "/templates" ? 0.9 : 0.7,
  }));

  const blogRoutes = BLOG_POSTS.map((post) => ({
    url: `${SITE_URL}/blog/${post.slug}`,
    lastModified: new Date(post.date),
    changeFrequency: "monthly",
    priority: 0.75,
  }));

  return [...staticRoutes, ...blogRoutes];
}
