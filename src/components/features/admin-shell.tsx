"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  ScanLine,
  ReceiptText,
  Users,
  BookMarked,
  BookPlus,
  FolderTree,
  Boxes,
  Truck,
  Wallet,
  BarChart3,
  UserCog,
  Settings,
  ScrollText,
  UserCircle,
  Store,
  PanelLeftClose,
  PanelLeftOpen,
  LogOut,
  ExternalLink,
  Menu,
  X,
} from "lucide-react";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { cn } from "@/lib/utils";
import type { SessionUser } from "@/types";

interface NavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
}

const NAV_GROUPS: Array<{ title: string; items: NavItem[] }> = [
  {
    title: "Overview",
    items: [{ label: "Dashboard", href: "/admin", icon: LayoutDashboard }],
  },
  {
    title: "Commerce",
    items: [
      { label: "POS Panel", href: "/admin/pos", icon: ScanLine },
      { label: "All Sales", href: "/admin/sales", icon: ReceiptText },
      { label: "Customers", href: "/admin/customers", icon: Users },
    ],
  },
  {
    title: "Catalog & Stock",
    items: [
      { label: "Book List", href: "/admin/books", icon: BookMarked },
      { label: "Add Books", href: "/admin/books/new", icon: BookPlus },
      { label: "Categories", href: "/admin/categories", icon: FolderTree },
      { label: "Stock & Batches", href: "/admin/stock", icon: Boxes },
      { label: "Purchases", href: "/admin/purchases", icon: Truck },
    ],
  },
  {
    title: "Finance",
    items: [
      { label: "Expenses", href: "/admin/expenses", icon: Wallet },
      { label: "Reports", href: "/admin/reports", icon: BarChart3 },
    ],
  },
  {
    title: "System",
    items: [
      { label: "Staffs", href: "/admin/staffs", icon: UserCog },
      { label: "Settings", href: "/admin/settings", icon: Settings },
      { label: "Activity Logs", href: "/admin/activity-logs", icon: ScrollText },
      { label: "Profile", href: "/admin/profile", icon: UserCircle },
      { label: "Storefront", href: "/admin/storefront", icon: Store },
    ],
  },
];

export function AdminShell({
  user,
  children,
}: {
  user: SessionUser;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [collapsed, setCollapsed] = React.useState(false);
  const [mobileOpen, setMobileOpen] = React.useState(false);

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  function isActive(href: string) {
    if (href === "/admin") return pathname === "/admin";
    if (href === "/admin/books") {
      return pathname === "/admin/books" || (pathname.startsWith("/admin/books/") && !pathname.startsWith("/admin/books/new"));
    }
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  const sidebarContent = (
    <div className="flex h-full flex-col">
      <div className="flex h-14 items-center justify-between border-b border-[#E5DFD5] px-4 dark:border-[#262A30]">
        <Link href="/admin" className="flex items-center gap-2.5 overflow-hidden">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded border border-[#181614] bg-[#181614] font-serif text-sm font-semibold text-[#FAF8F5] dark:border-[#F1EFEA] dark:bg-[#F1EFEA] dark:text-[#141517]">
            F
          </span>
          {!collapsed && (
            <div className="min-w-0">
              <p className="truncate font-serif text-sm font-semibold tracking-tight text-[#181614] dark:text-[#F1EFEA]">
                Folio &amp; Spine
              </p>
              <p className="truncate text-[10px] uppercase tracking-widest text-[#78716A] dark:text-[#8E8A84]">
                Back-Office ERP
              </p>
            </div>
          )}
        </Link>
        <button
          type="button"
          onClick={() => setCollapsed((c) => !c)}
          className="hidden rounded p-1 text-[#78716A] hover:bg-[#F3EFE8] hover:text-[#181614] lg:inline-flex dark:text-[#9B968E] dark:hover:bg-[#23262A] dark:hover:text-[#F1EFEA]"
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {collapsed ? (
            <PanelLeftOpen className="h-4 w-4" strokeWidth={1.75} />
          ) : (
            <PanelLeftClose className="h-4 w-4" strokeWidth={1.75} />
          )}
        </button>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          className="rounded p-1 text-[#78716A] lg:hidden"
          aria-label="Close menu"
        >
          <X className="h-4 w-4" strokeWidth={1.75} />
        </button>
      </div>

      <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-4">
        {NAV_GROUPS.map((group) => (
          <div key={group.title}>
            {!collapsed && (
              <p className="mb-1.5 px-2.5 text-[10px] font-medium uppercase tracking-widest text-[#8B847B] dark:text-[#78756F]">
                {group.title}
              </p>
            )}
            <ul className="space-y-0.5">
              {group.items.map((item) => {
                const Icon = item.icon;
                const active = isActive(item.href);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={() => setMobileOpen(false)}
                      title={collapsed ? item.label : undefined}
                      className={cn(
                        "flex items-center gap-2.5 rounded-md px-2.5 py-2 text-xs font-medium transition-colors",
                        active
                          ? "bg-[#181614] text-[#FAF8F5] dark:bg-[#F1EFEA] dark:text-[#141517]"
                          : "text-[#4A453F] hover:bg-[#EFEAE0] hover:text-[#181614] dark:text-[#B4AFA7] dark:hover:bg-[#23262A] dark:hover:text-[#F1EFEA]",
                        collapsed && "justify-center px-2"
                      )}
                    >
                      <Icon className="h-4 w-4 shrink-0" strokeWidth={1.75} />
                      {!collapsed && <span className="truncate">{item.label}</span>}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className="border-t border-[#E5DFD5] p-3 dark:border-[#262A30]">
        {!collapsed && (
          <div className="mb-2.5 rounded-md border border-[#EDE8DF] bg-[#FAF8F5] px-2.5 py-2 dark:border-[#2A2E34] dark:bg-[#141517]">
            <p className="truncate text-xs font-medium text-[#181614] dark:text-[#F1EFEA]">
              {user.name}
            </p>
            <p className="truncate font-mono text-[10px] uppercase text-[#78716A] dark:text-[#8E8A84]">
              {user.role.replace("_", " ")}
            </p>
          </div>
        )}
        <button
          type="button"
          onClick={handleLogout}
          className={cn(
            "flex w-full items-center gap-2 rounded-md px-2.5 py-2 text-xs font-medium text-[#78716A] transition-colors hover:bg-red-50 hover:text-red-700 dark:text-[#9B968E] dark:hover:bg-red-950/40 dark:hover:text-red-400",
            collapsed && "justify-center"
          )}
        >
          <LogOut className="h-4 w-4 shrink-0" strokeWidth={1.75} />
          {!collapsed && <span>Sign Out</span>}
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#FAF8F5] dark:bg-[#141517]">
      {/* Desktop Sidebar */}
      <aside
        className={cn(
          "no-print hidden shrink-0 border-r border-[#E5DFD5] bg-white transition-all duration-200 lg:block dark:border-[#262A30] dark:bg-[#1B1D20]",
          collapsed ? "w-16" : "w-60"
        )}
      >
        <div className="sticky top-0 h-screen">{sidebarContent}</div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="no-print fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-[#141517]/60"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 w-64 border-r border-[#E5DFD5] bg-white dark:border-[#262A30] dark:bg-[#1B1D20]">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="no-print sticky top-0 z-30 flex h-14 items-center justify-between border-b border-[#E5DFD5] bg-white/90 px-4 backdrop-blur-sm lg:px-6 dark:border-[#262A30] dark:bg-[#1B1D20]/90">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="rounded-md p-1.5 text-[#4A453F] hover:bg-[#F3EFE8] lg:hidden dark:text-[#B4AFA7] dark:hover:bg-[#23262A]"
              aria-label="Open navigation"
            >
              <Menu className="h-5 w-5" strokeWidth={1.75} />
            </button>
            <span className="text-xs font-medium uppercase tracking-widest text-[#78716A] dark:text-[#8E8A84]">
              Bookstore Operations
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              href="/admin/pos"
              className="hidden items-center gap-1.5 rounded-md border border-[#D8D1C5] bg-[#FAF8F5] px-3 py-1.5 text-xs font-medium text-[#181614] transition-colors hover:bg-[#EFEAE0] sm:inline-flex dark:border-[#2E3238] dark:bg-[#23262A] dark:text-[#F1EFEA] dark:hover:bg-[#2C3036]"
            >
              <ScanLine className="h-3.5 w-3.5" strokeWidth={1.75} />
              Open POS
            </Link>
            <Link
              href="/"
              target="_blank"
              className="inline-flex items-center gap-1.5 rounded-md border border-[#D8D1C5] px-3 py-1.5 text-xs font-medium text-[#4A453F] transition-colors hover:bg-[#F3EFE8] hover:text-[#181614] dark:border-[#2E3238] dark:text-[#A8A39B] dark:hover:bg-[#23262A] dark:hover:text-[#F1EFEA]"
            >
              <span>Storefront</span>
              <ExternalLink className="h-3 w-3" strokeWidth={1.75} />
            </Link>
            <ThemeToggle />
          </div>
        </header>

        <main className="flex-1 p-4 lg:p-6">{children}</main>
      </div>
    </div>
  );
}
