import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://aamantran.in";
  const lastModified = "2026-12-04";
  return [
    { url: `${baseUrl}/`, lastModified, priority: 1 },
    { url: `${baseUrl}/menu`, lastModified, priority: 0.9 },
    { url: `${baseUrl}/kitchen-lab`, lastModified, priority: 0.85 },
    { url: `${baseUrl}/story`, lastModified, priority: 0.8 },
    { url: `${baseUrl}/book`, lastModified, priority: 0.9 },
  ];
}
