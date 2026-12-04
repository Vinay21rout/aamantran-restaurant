import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/menu", "/kitchen-lab", "/story", "/book"],
        disallow: ["/aamantran-staff-desk-94k", "/api/"],
      },
    ],
  };
}
