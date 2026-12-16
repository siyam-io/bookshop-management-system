import type { MetadataRoute } from "next";
import { getCanonicalUrl } from "@/lib/seo";

const DISALLOWED = [
  "/admin/",
  "/api/",
  "/checkout",
  "/account",
  "/cart",
  "/login",
  "/register",
];

const AI_AND_SEARCH_CRAWLERS = [
  "Googlebot",
  "Bingbot",
  "OAI-SearchBot",
  "GPTBot",
  "ChatGPT-User",
  "PerplexityBot",
  "ClaudeBot",
  "Google-Extended",
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: DISALLOWED,
      },
      ...AI_AND_SEARCH_CRAWLERS.map((agent) => ({
        userAgent: agent,
        allow: "/",
        disallow: DISALLOWED,
      })),
    ],
    sitemap: getCanonicalUrl("/sitemap.xml"),
    host: getCanonicalUrl("/"),
  };
}
