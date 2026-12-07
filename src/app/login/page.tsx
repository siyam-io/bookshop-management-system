"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ShieldCheck, UserCog, User, Loader2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { toast } from "@/store/toast";

const DEMO_ROLES = [
  {
    key: "SUPER_ADMIN",
    label: "Super Admin",
    subtitle: "Full ERP & Staff Control",
    email: "admin@folioandspine.com",
    password: "Admin@123",
    icon: ShieldCheck,
  },
  {
    key: "STAFF",
    label: "Staff",
    subtitle: "POS, Orders & Stock",
    email: "staff@folioandspine.com",
    password: "Staff@123",
    icon: UserCog,
  },
  {
    key: "CUSTOMER",
    label: "Customer",
    subtitle: "Storefront & My Orders",
    email: "customer@folioandspine.com",
    password: "Customer@123",
    icon: User,
  },
] as const;

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextUrl = searchParams.get("next") || "";

  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [loading, setLoading] = React.useState(false);
  const [quickRoleLoading, setQuickRoleLoading] = React.useState<string | null>(null);

  async function performLogin(loginEmail: string, loginPassword: string) {
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: loginEmail, password: loginPassword }),
    });
    const json = await res.json();
    if (!json.success) {
      toast(json.error || "Sign in failed.", "error");
      return;
    }
    const role = json.data.user.role;
    toast(`Signed in as ${json.data.user.name}.`, "success");
    if (nextUrl && (role === "SUPER_ADMIN" || role === "STAFF" || !nextUrl.startsWith("/admin"))) {
      router.push(nextUrl);
    } else if (role === "SUPER_ADMIN" || role === "STAFF") {
      router.push("/admin");
    } else {
      router.push("/account");
    }
    router.refresh();
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      await performLogin(email, password);
    } finally {
      setLoading(false);
    }
  }

  async function handleQuickRoleLogin(roleItem: (typeof DEMO_ROLES)[number]) {
    setEmail(roleItem.email);
    setPassword(roleItem.password);
    setQuickRoleLoading(roleItem.key);
    try {
      await performLogin(roleItem.email, roleItem.password);
    } finally {
      setQuickRoleLoading(null);
    }
  }

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <div>
          <CardTitle className="text-xl">Sign In</CardTitle>
          <p className="mt-1 text-xs text-[#78716A] dark:text-[#9B968E]">
            Access your reader account or Folio &amp; Spine Back-Office.
          </p>
        </div>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Email Address"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="reader@folioandspine.com"
          />
          <Input
            label="Password"
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <Button
            type="submit"
            className="w-full"
            size="lg"
            loading={loading}
            disabled={Boolean(quickRoleLoading)}
          >
            Sign In
          </Button>
        </form>

        {/* Quick Role Access */}
        <div className="mt-6 border-t border-[#EDE8DF] pt-5 dark:border-[#262A30]">
          <p className="mb-3 text-[11px] font-medium uppercase tracking-widest text-[#78716A] dark:text-[#8E8A84]">
            Quick Role Login
          </p>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            {DEMO_ROLES.map((item) => {
              const Icon = item.icon;
              const isBusy = quickRoleLoading === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  disabled={loading || Boolean(quickRoleLoading)}
                  onClick={() => handleQuickRoleLogin(item)}
                  className="flex flex-col items-start rounded-md border border-[#E5DFD5] bg-[#FAF8F5] p-3 text-left transition-colors hover:border-[#8C3B2B] hover:bg-white disabled:pointer-events-none disabled:opacity-50 dark:border-[#2E3238] dark:bg-[#141517] dark:hover:border-[#C86B56] dark:hover:bg-[#23262A]"
                >
                  <div className="flex w-full items-center justify-between">
                    <Icon
                      className="h-4 w-4 text-[#8C3B2B] dark:text-[#C86B56]"
                      strokeWidth={1.75}
                    />
                    {isBusy && (
                      <Loader2 className="h-3.5 w-3.5 animate-spin text-[#78716A]" strokeWidth={1.75} />
                    )}
                  </div>
                  <span className="mt-2 text-xs font-medium text-[#181614] dark:text-[#F1EFEA]">
                    {item.label}
                  </span>
                  <span className="mt-0.5 text-[10px] leading-tight text-[#78716A] dark:text-[#9B968E]">
                    {item.subtitle}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-6 border-t border-[#EDE8DF] pt-4 text-center text-xs text-[#78716A] dark:border-[#262A30]">
          New to Folio &amp; Spine?{" "}
          <Link
            href="/register"
            className="font-medium text-[#8C3B2B] hover:underline dark:text-[#C86B56]"
          >
            Create an account
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}

export default function LoginPage() {
  return (
    <div className="flex min-h-screen flex-col bg-[#FAF8F5] dark:bg-[#141517]">
      <div className="flex items-center justify-between px-6 py-4">
        <Link href="/" className="font-serif text-lg font-semibold">
          Folio &amp; Spine
        </Link>
        <ThemeToggle />
      </div>
      <div className="flex flex-1 items-center justify-center px-4 py-12">
        <React.Suspense fallback={<p className="text-sm text-[#78716A]">Loading...</p>}>
          <LoginForm />
        </React.Suspense>
      </div>
    </div>
  );
}
