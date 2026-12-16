import { getCanonicalUrl } from "@/lib/seo";

export interface StoreInfoForSchema {
  storeName: string;
  tagline: string;
  email: string;
  phone: string;
  address: string;
  currency: string;
}

export function buildOrganizationSchema(store: StoreInfoForSchema) {
  const url = getCanonicalUrl("/");
  return {
    "@context": "https://schema.org",
    "@type": "BookStore",
    "@id": `${url}#organization`,
    name: store.storeName,
    description: store.tagline,
    url,
    email: store.email,
    telephone: store.phone,
    currenciesAccepted: store.currency || "BDT",
    paymentAccepted: "Cash on Delivery, SSLCommerz, Credit Card, Mobile Banking",
    priceRange: "৳৳",
    address: {
      "@type": "PostalAddress",
      streetAddress: store.address,
      addressLocality: "Dhaka",
      addressCountry: "BD",
    },
  };
}

export function buildWebSiteSchema(storeName: string) {
  const url = getCanonicalUrl("/");
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${url}#website`,
    name: storeName,
    url,
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${url}/shop?search={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
  };
}

export function buildBreadcrumbSchema(
  items: Array<{ name: string; path: string }>
) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: getCanonicalUrl(item.path),
    })),
  };
}

export function buildBookProductSchema(book: {
  title: string;
  slug: string;
  isbn: string;
  author: string;
  publisher: string;
  categoryName: string;
  description: string;
  coverImage: string | null;
  effectivePrice: number;
  totalStock: number;
  currency?: string;
}) {
  const url = getCanonicalUrl(`/shop/${book.slug}`);
  return {
    "@context": "https://schema.org",
    "@type": ["Book", "Product"],
    "@id": `${url}#product`,
    name: book.title,
    description: book.description,
    isbn: book.isbn,
    sku: book.isbn,
    url,
    ...(book.coverImage ? { image: [book.coverImage] } : {}),
    author: {
      "@type": "Person",
      name: book.author,
    },
    publisher: {
      "@type": "Organization",
      name: book.publisher,
    },
    brand: {
      "@type": "Brand",
      name: book.publisher,
    },
    category: book.categoryName,
    bookFormat: "https://schema.org/Paperback",
    offers: {
      "@type": "Offer",
      url,
      priceCurrency: book.currency || "BDT",
      price: book.effectivePrice,
      availability:
        book.totalStock > 0
          ? "https://schema.org/InStock"
          : "https://schema.org/OutOfStock",
      itemCondition: "https://schema.org/NewCondition",
      seller: {
        "@type": "Organization",
        name: "Folio & Spine Bookshop",
      },
    },
  };
}

export function buildItemListSchema(
  name: string,
  items: Array<{ name: string; path: string; image?: string | null }>
) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name,
    numberOfItems: items.length,
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      url: getCanonicalUrl(item.path),
      ...(item.image ? { image: item.image } : {}),
    })),
  };
}

export function buildBlogPostingSchema(post: {
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  coverImage: string | null;
  authorName: string;
  category: string;
  publishedAt: Date | string;
  updatedAt: Date | string;
}) {
  const url = getCanonicalUrl(`/blog/${post.slug}`);
  const published =
    typeof post.publishedAt === "string"
      ? post.publishedAt
      : post.publishedAt.toISOString();
  const modified =
    typeof post.updatedAt === "string"
      ? post.updatedAt
      : post.updatedAt.toISOString();

  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    "@id": `${url}#article`,
    headline: post.title,
    description: post.excerpt,
    articleSection: post.category,
    articleBody: post.content.slice(0, 1200),
    datePublished: published,
    dateModified: modified,
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": url,
    },
    ...(post.coverImage ? { image: [post.coverImage] } : {}),
    author: {
      "@type": "Person",
      name: post.authorName,
    },
    publisher: {
      "@type": "Organization",
      name: "Folio & Spine Bookshop",
    },
  };
}
