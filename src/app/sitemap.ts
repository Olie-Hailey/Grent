import type { MetadataRoute } from "next";
import { prisma } from "@/lib/prisma";

const baseUrl = (
  process.env.APP_URL ||
  process.env.NEXT_PUBLIC_APP_URL ||
  "https://grent-three.vercel.app"
)
  .trim()
  .replace(/\/+$/, "");

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: `${baseUrl}/`,
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 1,
    },
    {
      url: `${baseUrl}/katalog`,
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/promo`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.85,
    },
    {
      url: `${baseUrl}/cara-sewa`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.85,
    },
  ];

  try {
    const gadgets = await prisma.gadget.findMany({
      where: { isActive: true },
      select: { id: true, updatedAt: true },
    });

    const gadgetRoutes: MetadataRoute.Sitemap = gadgets.map((gadget) => ({
      url: `${baseUrl}/rent/${gadget.id}`,
      lastModified: gadget.updatedAt,
      changeFrequency: "weekly",
      priority: 0.8,
    }));

    return [...staticRoutes, ...gadgetRoutes];
  } catch {
    return staticRoutes;
  }
}
