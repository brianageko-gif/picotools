export const dynamic = "force-static";

import { tools } from "@/data/tools";

export default function sitemap() {
  const baseUrl = "https://picotools.example";
  const now = new Date();

  const staticRoutes = ["", "/about", "/privacy", "/terms", "/contact"].map((path) => ({
    url: `${baseUrl}${path}`,
    lastModified: now,
  }));

  const toolRoutes = tools.map((tool) => ({
    url: `${baseUrl}/tools/${tool.slug}`,
    lastModified: now,
  }));

  return [...staticRoutes, ...toolRoutes];
}
