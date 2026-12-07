"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { LogOut } from "lucide-react";
import { StoreHeader } from "@/components/features/store-header";
import { StoreFooter } from "@/components/features/store-footer";
import { CartDrawer } from "@/components/features/cart-drawer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { StatusTag, getOrderStatusTone } from "@/components/ui/status-tag";
import { formatBDT, formatDate } from "@/lib/utils";
import { toast } from "@/store/toast";
import type { SessionUser } from "@/types";

interface CustomerOrder {
  id: string;
  orderNumber: string;
  status: string;
  paymentMethod: string;
  paymentStatus: string;
  total: number;
  createdAt: string;
  items: Array<{ id: string; titleSnapshot: string; quantity: number; totalPrice: number }>;
}

export default function AccountPage() {
  const router = useRouter();
  const [user, setUser] = React.useState<SessionUser | null>(null);
  const [orders, setOrders] = React.useState<CustomerOrder[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [saving, setSaving] = React.useState(false);

  const [form, setForm] = React.useState({ name: "", phone: "", address: "" });

  React.useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((j) => {
        if (!j.success || !j.data.user) {
          router.push("/login?next=/account");
          return;
        }
        const u = j.data.user as SessionUser;
        setUser(u);
        setForm({
          name: u.name,
          phone: u.phone || "",
          address: u.address || "",
        });
        return fetch("/api/store/orders")
          .then((r) => r.json())
          .then((oj) => {
            if (oj.success) setOrders(oj.data);
          });
      })
      .finally(() => setLoading(false));
  }, [router]);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/auth/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const json = await res.json();
      if (!json.success) {
        toast(json.error || "Could not update profile.", "error");
        return;
      }
      setUser(json.data.user);
      toast("Profile updated.", "success");
    } finally {
      setSaving(false);
    }
  }

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#FAF8F5] dark:bg-[#141517]">
      <StoreHeader user={user} />
      <CartDrawer />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-[#E5DFD5] pb-5 dark:border-[#262A30]">
          <div>
            <h1 className="font-serif text-3xl font-medium">My Account</h1>
            <p className="mt-1 text-sm text-[#78716A]">
              Manage your delivery profile and review your order history.
            </p>
          </div>
          <div className="flex gap-2">
            {user && (user.role === "SUPER_ADMIN" || user.role === "STAFF") && (
              <Link href="/admin">
                <Button variant="outline" size="sm">
                  Open Admin Panel
                </Button>
              </Link>
            )}
            <Button variant="outline" size="sm" onClick={handleLogout}>
              <LogOut className="h-3.5 w-3.5" strokeWidth={1.75} />
              Sign Out
            </Button>
          </div>
        </div>

        {loading ? (
          <p className="text-sm text-[#78716A]">Loading account...</p>
        ) : (
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <Card className="h-fit lg:col-span-4">
              <CardHeader>
                <CardTitle>Reader Profile</CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSave} className="space-y-4">
                  <Input
                    label="Full Name"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                  />
                  <Input label="Email" value={user?.email || ""} disabled />
                  <Input
                    label="Phone"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  />
                  <Input
                    label="Default Delivery Address"
                    value={form.address}
                    onChange={(e) => setForm({ ...form, address: e.target.value })}
                  />
                  <Button type="submit" className="w-full" loading={saving}>
                    Save Changes
                  </Button>
                </form>
              </CardContent>
            </Card>

            <Card className="lg:col-span-8">
              <CardHeader>
                <CardTitle>Order History</CardTitle>
              </CardHeader>
              <CardContent>
                {orders.length === 0 ? (
                  <div className="py-10 text-center">
                    <p className="text-sm text-[#78716A]">You have not placed any orders yet.</p>
                    <Link href="/shop" className="mt-4 inline-block">
                      <Button variant="outline" size="sm">
                        Browse Catalog
                      </Button>
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {orders.map((order) => (
                      <div
                        key={order.id}
                        className="rounded-md border border-[#E5DFD5] bg-[#FAF8F5] p-4 dark:border-[#2E3238] dark:bg-[#141517]"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E5DFD5] pb-3 dark:border-[#262A30]">
                          <div>
                            <p className="font-mono text-xs font-semibold">{order.orderNumber}</p>
                            <p className="text-xs text-[#78716A]">{formatDate(order.createdAt)}</p>
                          </div>
                          <div className="flex items-center gap-2">
                            <StatusTag tone={getOrderStatusTone(order.status)}>
                              {order.status}
                            </StatusTag>
                            <StatusTag tone={getOrderStatusTone(order.paymentStatus)}>
                              {order.paymentMethod} · {order.paymentStatus}
                            </StatusTag>
                          </div>
                        </div>
                        <ul className="mt-3 space-y-1 text-xs">
                          {order.items.map((it) => (
                            <li key={it.id} className="flex justify-between">
                              <span>
                                {it.titleSnapshot} × {it.quantity}
                              </span>
                              <span className="font-mono tabular-nums">
                                {formatBDT(it.totalPrice)}
                              </span>
                            </li>
                          ))}
                        </ul>
                        <div className="mt-3 flex justify-between border-t border-[#E5DFD5] pt-2.5 text-sm font-semibold dark:border-[#262A30]">
                          <span>Total</span>
                          <span className="font-mono tabular-nums">{formatBDT(order.total)}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        )}
      </main>
      <StoreFooter />
    </div>
  );
}
