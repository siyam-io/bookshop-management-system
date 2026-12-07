"use client";

import * as React from "react";
import { PageHeader } from "@/components/features/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "@/store/toast";

export default function SettingsPage() {
  const [loading, setLoading] = React.useState(true);
  const [saving, setSaving] = React.useState(false);

  const [form, setForm] = React.useState({
    storeName: "",
    tagline: "",
    email: "",
    phone: "",
    address: "",
    currency: "BDT",
    currencySymbol: "৳",
    taxRate: "5",
    shippingCharge: "80",
    freeShippingMin: "2000",
    sslStoreId: "",
    sslStorePasswd: "",
    sslIsLive: false,
  });

  React.useEffect(() => {
    fetch("/api/admin/settings")
      .then((r) => r.json())
      .then((j) => {
        if (j.success) {
          const s = j.data;
          setForm({
            storeName: s.storeName,
            tagline: s.tagline,
            email: s.email,
            phone: s.phone,
            address: s.address,
            currency: s.currency,
            currencySymbol: s.currencySymbol,
            taxRate: String(s.taxRate),
            shippingCharge: String(s.shippingCharge),
            freeShippingMin: String(s.freeShippingMin),
            sslStoreId: s.sslStoreId,
            sslStorePasswd: s.sslStorePasswd,
            sslIsLive: s.sslIsLive,
          });
        }
      })
      .finally(() => setLoading(false));
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          taxRate: Number(form.taxRate),
          shippingCharge: Number(form.shippingCharge),
          freeShippingMin: Number(form.freeShippingMin),
        }),
      });
      const json = await res.json();
      if (!json.success) {
        toast(json.error || "Could not save settings.", "error");
        return;
      }
      toast("Store settings updated.", "success");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-60" />
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        title="Store Settings"
        description="Configure bookstore identity, BDT currency, tax & shipping rules, and SSLCommerz gateway."
      />

      <form onSubmit={handleSubmit} className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Store Identity &amp; Contact</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label="Store Name"
              required
              value={form.storeName}
              onChange={(e) => setForm({ ...form, storeName: e.target.value })}
            />
            <Input
              label="Tagline"
              value={form.tagline}
              onChange={(e) => setForm({ ...form, tagline: e.target.value })}
            />
            <Input
              label="Contact Email"
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
            <Input
              label="Contact Phone"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
            />
            <div className="sm:col-span-2">
              <Input
                label="Physical Address"
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Currency, Tax &amp; Shipping</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-5">
            <Input
              label="Currency Code"
              value={form.currency}
              onChange={(e) => setForm({ ...form, currency: e.target.value })}
            />
            <Input
              label="Symbol"
              value={form.currencySymbol}
              onChange={(e) => setForm({ ...form, currencySymbol: e.target.value })}
            />
            <Input
              label="Tax / VAT (%)"
              type="number"
              step="0.1"
              value={form.taxRate}
              onChange={(e) => setForm({ ...form, taxRate: e.target.value })}
            />
            <Input
              label="Shipping Fee (BDT)"
              type="number"
              value={form.shippingCharge}
              onChange={(e) => setForm({ ...form, shippingCharge: e.target.value })}
            />
            <Input
              label="Free Shipping Over"
              type="number"
              value={form.freeShippingMin}
              onChange={(e) => setForm({ ...form, freeShippingMin: e.target.value })}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>SSLCommerz Payment Gateway</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Input
                label="SSLCommerz Store ID"
                value={form.sslStoreId}
                onChange={(e) => setForm({ ...form, sslStoreId: e.target.value })}
              />
              <Input
                label="SSLCommerz Store Password"
                type="password"
                value={form.sslStorePasswd}
                onChange={(e) => setForm({ ...form, sslStorePasswd: e.target.value })}
              />
            </div>
            <label className="flex items-center gap-2 text-sm text-[#4A453F] dark:text-[#C5C0B8]">
              <input
                type="checkbox"
                checked={form.sslIsLive}
                onChange={(e) => setForm({ ...form, sslIsLive: e.target.checked })}
              />
              Enable Live Production Gateway (leave unchecked for SSLCommerz Sandbox)
            </label>
          </CardContent>
        </Card>

        <div className="flex justify-end">
          <Button type="submit" size="lg" loading={saving}>
            Save Store Configuration
          </Button>
        </div>
      </form>
    </div>
  );
}
