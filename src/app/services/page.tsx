import type { Metadata } from "next";
import Link from "next/link";
import { BookOpen, Package, Library, Bookmark } from "lucide-react";
import { StoreShell } from "@/components/features/store-shell";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { JsonLd } from "@/components/shared/JsonLd";
import { buildMetadata } from "@/lib/seo";
import { buildBreadcrumbSchema } from "@/lib/structured-data";

export const dynamic = "force-dynamic";

export const metadata: Metadata = buildMetadata({
  title: "Bookshop Services",
  description:
    "Special edition import sourcing, institutional library curation, archival gift wrapping, and reading room access in Dhaka.",
  path: "/services",
});

const SERVICES = [
  {
    icon: BookOpen,
    title: "Special Edition & Import Sourcing",
    description:
      "Searching for a specific university press title, out-of-print translation, or design monograph? Our buyers source directly from UK, US, and South Asian publishers on bi-weekly consignments.",
  },
  {
    icon: Library,
    title: "Institutional & Studio Library Curation",
    description:
      "We assemble bespoke reference shelves for architecture studios, engineering teams, universities, and hospitality spaces with consolidated invoicing and batch tracking.",
  },
  {
    icon: Package,
    title: "Archival Gift Wrapping & Nationwide Courier",
    description:
      "Every online order is wrapped in kraft paper with corner protection and dispatched across Bangladesh with Cash on Delivery or prepaid SSLCommerz settlement.",
  },
  {
    icon: Bookmark,
    title: "Quiet Reading Room & Author Evenings",
    description:
      "Our Banani reading room hosts monthly essays, translation roundtables, and quiet weekend reading hours with complimentary filter coffee for registered members.",
  },
];

export default function ServicesPage() {
  return (
    <StoreShell>
      <JsonLd
        data={buildBreadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Services", path: "/services" },
        ])}
      />
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="max-w-2xl border-b border-[#E5DFD5] pb-8 dark:border-[#262A30]">
          <p className="font-mono text-xs uppercase tracking-widest text-[#8C3B2B] dark:text-[#C86B56]">
            Bookshop Services
          </p>
          <h1 className="mt-2 font-serif text-4xl font-medium">
            Thoughtful book sourcing and curation beyond the shelf.
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-[#5C564E] dark:text-[#A8A39B]">
            Whether you are building a personal library or outfitting a studio reading room, our
            booksellers assist from title discovery through delivery.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
          {SERVICES.map((svc) => {
            const Icon = svc.icon;
            return (
              <Card key={svc.title}>
                <CardContent className="p-6">
                  <Icon
                    className="h-5 w-5 text-[#8C3B2B] dark:text-[#C86B56]"
                    strokeWidth={1.75}
                  />
                  <h2 className="mt-4 font-serif text-xl font-medium">{svc.title}</h2>
                  <p className="mt-2 text-sm leading-relaxed text-[#5C564E] dark:text-[#A8A39B]">
                    {svc.description}
                  </p>
                </CardContent>
              </Card>
            );
          })}
        </div>

        <div className="mt-12 rounded-lg border border-[#E5DFD5] bg-white p-8 text-center dark:border-[#262A30] dark:bg-[#1B1D20]">
          <h2 className="font-serif text-2xl font-medium">Have a special request or bulk list?</h2>
          <p className="mx-auto mt-2 max-w-lg text-sm text-[#78716A] dark:text-[#9B968E]">
            Send us your ISBN list or studio brief and our sourcing desk will respond within one
            business day with availability and pricing in BDT.
          </p>
          <Link href="/contact" className="mt-5 inline-block">
            <Button>Contact the Sourcing Desk</Button>
          </Link>
        </div>
      </div>
    </StoreShell>
  );
}
