import { getSessionUser } from "@/lib/auth";
import { StoreHeader } from "./store-header";
import { StoreFooter } from "./store-footer";
import { CartDrawer } from "./cart-drawer";

export async function StoreShell({ children }: { children: React.ReactNode }) {
  const user = await getSessionUser();

  return (
    <div className="flex min-h-screen flex-col bg-[#FAF8F5] dark:bg-[#141517]">
      <StoreHeader user={user} />
      <CartDrawer />
      <main className="flex-1">{children}</main>
      <StoreFooter />
    </div>
  );
}
