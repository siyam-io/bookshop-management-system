"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CreditCard, Truck } from "lucide-react";
import { StoreHeader } from "@/components/features/store-header";
import { StoreFooter } from "@/components/features/store-footer";
import { CartDrawer } from "@/components/features/cart-drawer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useCartStore } from "@/store/cart";
import { formatBDT } from "@/lib/utils";
import { toast } from "@/store/toast";
import type { SessionUser } from "@/types";

export default function CheckoutPage() {
  const router = useRouter();
  const { items, clearCart } = useCartStore();
  const [user, setUser] = React.useState<SessionUser | null>(null);
  const [mounted, setMounted] = React.useState(false);
  const [submitting, setSubmitting] = React.useState(false);

  const [paymentMethod, setPaymentMethod] = React.useState<"COD" | "SSLCOMMERZ">("COD");
  const [form, setForm] = React.useState({
    customerName: "",
    customerEmail: "",
    customerPhone: "",
    shippingAddress: "",
    shippingCity: "Dhaka",
    notes: "",
  });

  React.useEffect(() => {
    setMounted(true);
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((j) => {
        if (j.success && j.data.user) {
          const u = j.data.user as SessionUser;
          setUser(u);
          setForm((prev) => ({
            ...prev,
            customerName: prev.customerName || u.name || "",
            customerEmail: prev.customerEmail || u.email || "",
            customerPhone: prev.customerPhone || u.phone || "",
            shippingAddress: prev.shippingAddress || u.address || "",
          }));
        }
      });
  }, []);

  const subtotal = mounted ? items.reduce((s, i) => s + i.price * i.quantity, 0) : 0;
  const shipping = subtotal >= 2000 || subtotal === 0 ? 0 : 80;
  const tax = Number((subtotal * 0.05).toFixed(2));
  const total = Number((subtotal + tax + shipping).toFixed(2));

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (items.length === 0) {
      toast("Your reading bag is empty.", "error");
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        ...form,
        paymentMethod,
        items: items.map((i) => ({ bookId: i.bookId, quantity: i.quantity })),
      };

      if (paymentMethod === "COD") {
        const res = await fetch("/api/store/orders", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        const json = await res.json();
        if (!json.success) {
          toast(json.error || "Could not place order.", "error");
          return;
        }
        clearCart();
        router.push(
          `/checkout/confirmation?status=success&method=COD&order=${encodeURIComponent(
            json.data.orderNumber
          )}`
        );
      } else {
        const res = await fetch("/api/payment/sslcommerz/init", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        const json = await res.json();
        if (!json.success) {
          toast(json.error || "SSLCommerz initialization failed.", "error");
          return;
        }
        clearCart();
        window.location.href = json.data.gatewayUrl;
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#FAF8F5] dark:bg-[#141517]">
      <StoreHeader user={user} />
      <CartDrawer />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-8 border-b border-[#E5DFD5] pb-5 dark:border-[#262A30]">
          <p className="font-mono text-xs uppercase tracking-widest text-[#8C3B2B] dark:text-[#C86B56]">
            Checkout
          </p>
          <h1 className="mt-1 font-serif text-3xl font-medium">Delivery &amp; Payment</h1>
        </div>

        {!mounted ? (
          <p className="text-sm text-[#78716A]">Loading checkout...</p>
        ) : items.length === 0 ? (
          <Card>
            <CardContent className="py-14 text-center">
              <p className="font-serif text-lg">Your reading bag is empty.</p>
              <Link href="/shop" className="mt-4 inline-block">
                <Button variant="outline">Return to Catalog</Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="space-y-6 lg:col-span-7">
              <Card>
                <CardHeader>
                  <CardTitle>Shipping Information</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <Input
                      label="Full Name"
                      required
                      value={form.customerName}
                      onChange={(e) => setForm({ ...form, customerName: e.target.value })}
                    />
                    <Input
                      label="Email Address"
                      type="email"
                      required
                      value={form.customerEmail}
                      onChange={(e) => setForm({ ...form, customerEmail: e.target.value })}
                    />
                  </div>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <Input
                      label="Phone Number"
                      required
                      value={form.customerPhone}
                      onChange={(e) => setForm({ ...form, customerPhone: e.target.value })}
                      placeholder="+880 17..."
                    />
                    <Input
                      label="City"
                      required
                      value={form.shippingCity}
                      onChange={(e) => setForm({ ...form, shippingCity: e.target.value })}
                    />
                  </div>
                  <Input
                    label="Full Delivery Address"
                    required
                    value={form.shippingAddress}
                    onChange={(e) => setForm({ ...form, shippingAddress: e.target.value })}
                    placeholder="House, Road, Area"
                  />
                  <Textarea
                    label="Delivery Notes (Optional)"
                    rows={3}
                    value={form.notes}
                    onChange={(e) => setForm({ ...form, notes: e.target.value })}
                    placeholder="Gate instructions or gift wrapping note"
                  />
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Payment Method</CardTitle>
                </CardHeader>
                <CardContent className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod("COD")}
                    className={`flex items-start gap-3 rounded-lg border p-4 text-left transition-colors ${
                      paymentMethod === "COD"
                        ? "border-[#8C3B2B] bg-[#F4E8E5]/50 dark:border-[#C86B56] dark:bg-[#C86B56]/10"
                        : "border-[#E5DFD5] bg-white dark:border-[#2E3238] dark:bg-[#1B1D20]"
                    }`}
                  >
                    <Truck className="mt-0.5 h-5 w-5 shrink-0 text-[#8C3B2B] dark:text-[#C86B56]" strokeWidth={1.75} />
                    <div>
                      <p className="text-sm font-medium">Cash on Delivery (COD)</p>
                      <p className="mt-0.5 text-xs text-[#78716A]">
                        Pay in BDT cash upon doorstep delivery. Stock is reserved immediately.
                      </p>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentMethod("SSLCOMMERZ")}
                    className={`flex items-start gap-3 rounded-lg border p-4 text-left transition-colors ${
                      paymentMethod === "SSLCOMMERZ"
                        ? "border-[#8C3B2B] bg-[#F4E8E5]/50 dark:border-[#C86B56] dark:bg-[#C86B56]/10"
                        : "border-[#E5DFD5] bg-white dark:border-[#2E3238] dark:bg-[#1B1D20]"
                    }`}
                  >
                    <CreditCard className="mt-0.5 h-5 w-5 shrink-0 text-[#8C3B2B] dark:text-[#C86B56]" strokeWidth={1.75} />
                    <div>
                      <p className="text-sm font-medium">SSLCommerz Online Payment</p>
                      <p className="mt-0.5 text-xs text-[#78716A]">
                        Cards, bKash, Nagad, Rocket &amp; net banking via SSLCommerz gateway.
                      </p>
                    </div>
                  </button>
                </CardContent>
              </Card>
            </div>

            <Card className="h-fit lg:col-span-5">
              <CardHeader>
                <CardTitle>Order Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <ul className="divide-y divide-[#EDE8DF] text-xs dark:divide-[#262A30]">
                  {items.map((item) => (
                    <li key={item.bookId} className="flex justify-between py-2.5">
                      <span className="pr-3">
                        <span className="font-medium">{item.title}</span> × {item.quantity}
                      </span>
                      <span className="font-mono tabular-nums">
                        {formatBDT(item.price * item.quantity)}
                      </span>
                    </li>
                  ))}
                </ul>

                <div className="space-y-1.5 border-t border-[#EDE8DF] pt-3 text-sm dark:border-[#262A30]">
                  <div className="flex justify-between text-[#78716A]">
                    <span>Subtotal</span>
                    <span className="font-mono tabular-nums">{formatBDT(subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-[#78716A]">
                    <span>VAT (5%)</span>
                    <span className="font-mono tabular-nums">{formatBDT(tax)}</span>
                  </div>
                  <div className="flex justify-between text-[#78716A]">
                    <span>Shipping</span>
                    <span className="font-mono tabular-nums">
                      {shipping === 0 ? "Free" : formatBDT(shipping)}
                    </span>
                  </div>
                  <div className="flex justify-between border-t border-[#EDE8DF] pt-2.5 text-base font-semibold dark:border-[#262A30]">
                    <span>Total Payable</span>
                    <span className="font-mono tabular-nums">{formatBDT(total)}</span>
                  </div>
                </div>

                <Button type="submit" size="lg" className="w-full" loading={submitting}>
                  {paymentMethod === "COD"
                    ? "Place Cash on Delivery Order"
                    : "Proceed to SSLCommerz Payment"}
                </Button>
              </CardContent>
            </Card>
          </form>
        )}
      </main>
      <StoreFooter />
    </div>
  );
}
