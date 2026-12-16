"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ShoppingBag, User, Menu, X, ShieldCheck } from "lucide-react";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { useCartStore } from "@/store/cart";
import { cn } from "@/lib/utils";
import type { SessionUser } from "@/types";

const LINKS = [
  { label: "Home", href: "/" },
  { label: "Shop", href: "/shop" },
  { label: "Services", href: "/services" },
  { label: "Journal", href: "/blog" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
];

export function StoreHeader({ user }: { user: SessionUser | null }) {
  const pathname = usePathname();
  const { openDrawer, items } = useCartStore();
  const [mounted, setMounted] = React.useState(false);
  const [mobileOpen, setMobileOpen] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  const cartCount = mounted ? items.reduce((s, i) => s + i.quantity, 0) : 0;

  return (
    <header className="sticky top-0 z-40 border-b border-[#E5DFD5] bg-[#FAF8F5]/95 backdrop-blur-sm dark:border-[#262A30] dark:bg-[#141517]/95">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-8">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded border border-[#181614] bg-[#181614] font-serif text-base font-semibold text-[#FAF8F5] dark:border-[#F1EFEA] dark:bg-[#F1EFEA] dark:text-[#141517]">
              F
            </span>
            <span className="font-serif text-lg font-semibold tracking-tight text-[#181614] dark:text-[#F1EFEA]">
              Folio &amp; Spine
            </span>
          </Link>

          <nav aria-label="Primary navigation" className="hidden items-center gap-6 md:flex">
            {LINKS.map((link) => {
              const active =
                link.href === "/"
                  ? pathname === "/"
                  : pathname === link.href || pathname.startsWith(`${link.href}/`);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "text-sm transition-colors",
                    active
                      ? "font-medium text-[#181614] underline decoration-[#8C3B2B] decoration-1 underline-offset-8 dark:text-[#F1EFEA] dark:decoration-[#C86B56]"
                      : "text-[#5C564E] hover:text-[#181614] dark:text-[#A8A39B] dark:hover:text-[#F1EFEA]"
                  )}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-2">
          {user && (user.role === "SUPER_ADMIN" || user.role === "STAFF") && (
            <Link
              href="/admin"
              className="hidden items-center gap-1.5 rounded-md border border-[#D8D1C5] bg-white px-3 py-1.5 text-xs font-medium text-[#181614] transition-colors hover:bg-[#F3EFE8] sm:inline-flex dark:border-[#2E3238] dark:bg-[#1B1D20] dark:text-[#F1EFEA] dark:hover:bg-[#23262A]"
            >
              <ShieldCheck className="h-3.5 w-3.5 text-[#8C3B2B] dark:text-[#C86B56]" strokeWidth={1.75} />
              Admin Panel
            </Link>
          )}

          <Link
            href={user ? "/account" : "/login"}
            className="inline-flex h-9 items-center gap-1.5 rounded-md border border-[#E5DFD5] bg-white px-3 text-xs font-medium text-[#4A453F] transition-colors hover:bg-[#F3EFE8] hover:text-[#181614] dark:border-[#2E3238] dark:bg-[#1B1D20] dark:text-[#A8A39B] dark:hover:bg-[#23262A] dark:hover:text-[#F1EFEA]"
          >
            <User className="h-3.5 w-3.5" strokeWidth={1.75} />
            <span className="hidden sm:inline">{user ? user.name.split(" ")[0] : "Sign In"}</span>
          </Link>

          <button
            type="button"
            onClick={openDrawer}
            aria-label="Open shopping cart"
            className="relative inline-flex h-9 items-center gap-1.5 rounded-md border border-[#181614] bg-[#181614] px-3 text-xs font-medium text-[#FAF8F5] transition-colors hover:bg-[#2F2B27] dark:border-[#F1EFEA] dark:bg-[#F1EFEA] dark:text-[#141517] dark:hover:bg-[#E2DFD7]"
          >
            <ShoppingBag className="h-3.5 w-3.5" strokeWidth={1.75} />
            <span className="font-mono tabular-nums">{cartCount}</span>
          </button>

          <ThemeToggle />

          <button
            type="button"
            onClick={() => setMobileOpen((o) => !o)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-[#E5DFD5] md:hidden dark:border-[#2E3238]"
            aria-label="Toggle navigation menu"
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav"
          >
            {mobileOpen ? (
              <X className="h-4 w-4" strokeWidth={1.75} />
            ) : (
              <Menu className="h-4 w-4" strokeWidth={1.75} />
            )}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav
          id="mobile-nav"
          aria-label="Mobile navigation"
          className="border-t border-[#E5DFD5] bg-[#FAF8F5] px-4 py-3 md:hidden dark:border-[#262A30] dark:bg-[#141517]"
        >
          <ul className="space-y-1">
            {LINKS.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className="block rounded-md px-3 py-2 text-sm text-[#4A453F] hover:bg-[#EFEAE0] dark:text-[#C5C0B8] dark:hover:bg-[#23262A]"
                >
                  {link.label}
                </Link>
              </li>
            ))}
            {user && (user.role === "SUPER_ADMIN" || user.role === "STAFF") && (
              <li>
                <Link
                  href="/admin"
                  onClick={() => setMobileOpen(false)}
                  className="block rounded-md px-3 py-2 text-sm font-medium text-[#8C3B2B] dark:text-[#C86B56]"
                >
                  Admin Panel
                </Link>
              </li>
            )}
          </ul>
        </nav>
      )}
    </header>
  );
}
