import type { MetadataRoute } from "next";

const baseUrl = (
  process.env.APP_URL ||
  process.env.NEXT_PUBLIC_APP_URL ||
  "https://grent-three.vercel.app"
)
  .trim()
  .replace(/\/+$/, "");

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/katalog", "/promo", "/cara-sewa", "/rent/"],
        disallow: [
          "/admin",
          "/api",
          "/invoice",
          "/profile",
          "/pesanan-saya",
          "/demo",
          "/login",
        ],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
