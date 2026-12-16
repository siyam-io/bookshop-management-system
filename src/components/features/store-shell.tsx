import { getSessionUser } from "@/lib/auth";
import { StoreHeader } from "./store-header";
import { StoreFooter } from "./store-footer";
import { CartDrawer } from "./cart-drawer";

export async function StoreShell({ children }: { children: React.ReactNode }) {
  const user = await getSessionUser();

  return (
    <div className="flex min-h-screen flex-col bg-[#FAF8F5] dark:bg-[#141517]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-md focus:bg-[#181614] focus:px-4 focus:py-2 focus:text-xs focus:font-medium focus:text-[#FAF8F5] dark:focus:bg-[#F1EFEA] dark:focus:text-[#141517]"
      >
        Skip to main content
      </a>
      <StoreHeader user={user} />
      <CartDrawer />
      <main id="main-content" tabIndex={-1} className="flex-1 focus:outline-none">
        {children}
      </main>
      <StoreFooter />
    </div>
  );
}
