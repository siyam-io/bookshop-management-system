import type { Metadata } from "next";
import { getAppUrl } from "@/lib/utils";

const DEFAULT_STORE_NAME = "Folio & Spine";
const DEFAULT_DESCRIPTION =
  "An independent Dhaka bookshop curating literary fiction, history, essays, architecture monographs, and enduring translated editions with nationwide delivery across Bangladesh.";

export interface BuildMetadataInput {
  title?: string;
  description?: string;
  path?: string;
  keywords?: string[];
  image?: string | null;
  type?: "website" | "article";
  noIndex?: boolean;
  storeName?: string;
  publishedTime?: string;
  modifiedTime?: string;
  authors?: string[];
}

export function getCanonicalUrl(path = "/"): string {
  const base = getAppUrl();
  const cleanPath = path.startsWith("/") ? path : `/${path}`;
  return cleanPath === "/" ? base : `${base}${cleanPath}`;
}

export function buildMetadata({
  title,
  description = DEFAULT_DESCRIPTION,
  path = "/",
  keywords = [
    "Folio and Spine",
    "Dhaka bookshop",
    "online bookstore Bangladesh",
    "literary fiction",
    "buy books in BDT",
    "independent bookshop",
  ],
  image,
  type = "website",
  noIndex = false,
  storeName = DEFAULT_STORE_NAME,
  publishedTime,
  modifiedTime,
  authors,
}: BuildMetadataInput = {}): Metadata {
  const canonical = getCanonicalUrl(path);
  const fullTitle = title ? `${title} | ${storeName}` : `${storeName} — Independent Bookshop`;
  const cleanDesc = description.replace(/\s+/g, " ").trim().slice(0, 160);
  const ogImages = image
    ? [
        {
          url: image,
          width: 1200,
          height: 630,
          alt: title || storeName,
        },
      ]
    : undefined;

  return {
    title: title || fullTitle,
    description: cleanDesc,
    keywords,
    alternates: {
      canonical,
    },
    robots: noIndex
      ? {
          index: false,
          follow: false,
          googleBot: {
            index: false,
            follow: false,
            noimageindex: true,
          },
        }
      : {
          index: true,
          follow: true,
          googleBot: {
            index: true,
            follow: true,
            "max-image-preview": "large",
            "max-snippet": -1,
            "max-video-preview": -1,
          },
        },
    openGraph: {
      type,
      title: fullTitle,
      description: cleanDesc,
      url: canonical,
      siteName: storeName,
      locale: "en_US",
      ...(ogImages ? { images: ogImages } : {}),
      ...(type === "article"
        ? {
            publishedTime,
            modifiedTime,
            authors,
          }
        : {}),
    },
    twitter: {
      card: ogImages ? "summary_large_image" : "summary",
      title: fullTitle,
      description: cleanDesc,
      ...(ogImages ? { images: ogImages.map((i) => i.url) } : {}),
    },
  };
}
