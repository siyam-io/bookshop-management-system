import Link from "next/link";

export function StoreFooter() {
  return (
    <footer className="mt-20 border-t border-[#E5DFD5] bg-white dark:border-[#262A30] dark:bg-[#1B1D20]">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-4 py-14 sm:px-6 md:grid-cols-4 lg:px-8">
        <div className="md:col-span-2">
          <p className="font-serif text-xl font-semibold text-[#181614] dark:text-[#F1EFEA]">
            Folio &amp; Spine Bookshop
          </p>
          <p className="mt-2 max-w-md text-sm leading-relaxed text-[#78716A] dark:text-[#9B968E]">
            An independent Dhaka bookshop dedicated to enduring literary editions, history,
            essays, architecture monographs, and technical craft.
          </p>
          <p className="mt-4 font-mono text-xs text-[#78716A] dark:text-[#8E8A84]">
            House 42, Road 11, Banani, Dhaka 1213 · Open Sat–Thu, 10:00–21:00
          </p>
        </div>

        <div>
          <p className="text-xs font-medium uppercase tracking-widest text-[#78716A] dark:text-[#8E8A84]">
            Bookshop
          </p>
          <ul className="mt-3 space-y-2 text-sm text-[#4A453F] dark:text-[#B4AFA7]">
            <li>
              <Link href="/shop" className="hover:text-[#181614] dark:hover:text-[#F1EFEA]">
                Browse Catalog
              </Link>
            </li>
            <li>
              <Link href="/services" className="hover:text-[#181614] dark:hover:text-[#F1EFEA]">
                Bookshop Services
              </Link>
            </li>
            <li>
              <Link href="/blog" className="hover:text-[#181614] dark:hover:text-[#F1EFEA]">
                Editorial Journal
              </Link>
            </li>
            <li>
              <Link href="/about" className="hover:text-[#181614] dark:hover:text-[#F1EFEA]">
                Our Story
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <p className="text-xs font-medium uppercase tracking-widest text-[#78716A] dark:text-[#8E8A84]">
            Reader Desk
          </p>
          <ul className="mt-3 space-y-2 text-sm text-[#4A453F] dark:text-[#B4AFA7]">
            <li>
              <Link href="/account" className="hover:text-[#181614] dark:hover:text-[#F1EFEA]">
                My Account &amp; Orders
              </Link>
            </li>
            <li>
              <Link href="/cart" className="hover:text-[#181614] dark:hover:text-[#F1EFEA]">
                Shopping Bag
              </Link>
            </li>
            <li>
              <Link href="/contact" className="hover:text-[#181614] dark:hover:text-[#F1EFEA]">
                Contact Us
              </Link>
            </li>
            <li>
              <Link href="/admin" className="hover:text-[#181614] dark:hover:text-[#F1EFEA]">
                Staff Back-Office
              </Link>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-[#EDE8DF] dark:border-[#262A30]">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 py-5 text-xs text-[#78716A] sm:flex-row sm:px-6 lg:px-8 dark:text-[#8E8A84]">
          <p>© {new Date().getFullYear()} Folio &amp; Spine Bookshop. All rights reserved.</p>
          <p className="font-mono">Currency: BDT (৳) · Cash on Delivery &amp; SSLCommerz</p>
        </div>
      </div>
    </footer>
  );
}
