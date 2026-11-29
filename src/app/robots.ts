import type { MetadataRoute } from "next";
import { site } from "@/config/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/admin", "/account", "/cart", "/checkout", "/wishlist", "/login", "/register", "/design", "/auth"] }],
    sitemap: `${site.url}/sitemap.xml`,
  };
}
