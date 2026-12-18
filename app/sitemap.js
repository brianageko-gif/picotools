export const dynamic = "force-static";

import { tools } from "@/data/tools";

export default function sitemap() {
  const baseUrl = "https://picotools-ana.pages.dev";
  const now = new Date();

  const staticRoutes = ["", "/store", "/about", "/privacy", "/terms", "/contact"].map((path) => ({
    url: `${baseUrl}${path}`,
    lastModified: now,
  }));

  const toolRoutes = (tools || [])
    .filter((tool) => tool && typeof tool.slug === "string" && tool.slug.trim().length > 0)
    .map((tool) => ({
      url: `${baseUrl}/tools/${tool.slug.trim()}`,
      lastModified: now,
    }));

  return [...staticRoutes, ...toolRoutes];
}
