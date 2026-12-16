import type { Metadata } from "next";
import Link from "next/link";
import { StoreShell } from "@/components/features/store-shell";
import { Button } from "@/components/ui/button";
import { JsonLd } from "@/components/shared/JsonLd";
import { buildMetadata } from "@/lib/seo";
import { buildBreadcrumbSchema } from "@/lib/structured-data";

export const dynamic = "force-dynamic";

export const metadata: Metadata = buildMetadata({
  title: "About Folio & Spine",
  description:
    "Learn about Folio & Spine, an independent bookshop in Banani, Dhaka curating enduring literary fiction, history, essays, and design monographs.",
  path: "/about",
});

export default function AboutPage() {
  return (
    <StoreShell>
      <JsonLd
        data={buildBreadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "About", path: "/about" },
        ])}
      />
      <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
        <p className="font-mono text-xs uppercase tracking-widest text-[#8C3B2B] dark:text-[#C86B56]">
          Our Story
        </p>
        <h1 className="mt-2 font-serif text-4xl font-medium leading-tight sm:text-5xl">
          An independent Dhaka bookshop built for slow reading and lasting shelves.
        </h1>

        <div className="mt-10 space-y-6 border-t border-[#E5DFD5] pt-8 text-base leading-relaxed text-[#4A453F] dark:border-[#262A30] dark:text-[#C5C0B8]">
          <p>
            Folio &amp; Spine began as a single room of carefully chosen literary fiction, South
            Asian history, architectural monographs, and engineering classics in Banani, Dhaka.
            Our premise was simple: readers deserve a bookshop that values editorial judgment
            over algorithmic volume.
          </p>
          <p>
            Every copy in our store is sourced directly from trusted publishers and tracked at
            the batch level from receiving dock to reading table. Whether you visit our counter
            in person or order online from anywhere in Bangladesh, you receive the exact edition
            listed—packed carefully and priced transparently in BDT.
          </p>
          <p>
            Behind the shelves, our booksellers operate on a unified inventory and point-of-sale
            ledger so online availability always reflects what is physically on hand.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-6 rounded-lg border border-[#E5DFD5] bg-white p-6 sm:grid-cols-3 dark:border-[#262A30] dark:bg-[#1B1D20]">
          <div>
            <p className="font-mono text-xs uppercase tracking-wider text-[#78716A]">Flagship</p>
            <p className="mt-1 font-serif text-base font-medium">Banani, Dhaka 1213</p>
            <p className="mt-1 text-xs text-[#78716A]">House 42, Road 11</p>
          </div>
          <div>
            <p className="font-mono text-xs uppercase tracking-wider text-[#78716A]">Hours</p>
            <p className="mt-1 font-serif text-base font-medium">Sat – Thu</p>
            <p className="mt-1 text-xs text-[#78716A]">10:00 AM – 9:00 PM</p>
          </div>
          <div>
            <p className="font-mono text-xs uppercase tracking-wider text-[#78716A]">Inquiries</p>
            <p className="mt-1 font-serif text-base font-medium">hello@folioandspine.com</p>
            <p className="mt-1 text-xs text-[#78716A]">+880 1711-204501</p>
          </div>
        </div>

        <div className="mt-10 flex gap-3">
          <Link href="/shop">
            <Button>Browse the Catalog</Button>
          </Link>
          <Link href="/contact">
            <Button variant="outline">Write to Us</Button>
          </Link>
        </div>
      </div>
    </StoreShell>
  );
}
