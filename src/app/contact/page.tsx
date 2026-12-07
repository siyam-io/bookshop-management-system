"use client";

import * as React from "react";
import { Mail, MapPin, Phone, Clock } from "lucide-react";
import { StoreHeader } from "@/components/features/store-header";
import { StoreFooter } from "@/components/features/store-footer";
import { CartDrawer } from "@/components/features/cart-drawer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { toast } from "@/store/toast";
import type { SessionUser } from "@/types";

export default function ContactPage() {
  const [user, setUser] = React.useState<SessionUser | null>(null);
  const [submitting, setSubmitting] = React.useState(false);
  const [submitted, setSubmitted] = React.useState(false);

  const [form, setForm] = React.useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });

  React.useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((j) => {
        if (j.success && j.data.user) {
          setUser(j.data.user);
          setForm((prev) => ({
            ...prev,
            name: prev.name || j.data.user.name,
            email: prev.email || j.data.user.email,
          }));
        }
      });
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const json = await res.json();
      if (!json.success) {
        toast(json.error || "Could not send message.", "error");
        return;
      }
      toast("Message sent. Our booksellers will respond shortly.", "success");
      setSubmitted(true);
      setForm({ name: "", email: "", subject: "", message: "" });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#FAF8F5] dark:bg-[#141517]">
      <StoreHeader user={user} />
      <CartDrawer />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-14 sm:px-6 lg:px-8">
        <div className="mb-10 max-w-2xl border-b border-[#E5DFD5] pb-6 dark:border-[#262A30]">
          <p className="font-mono text-xs uppercase tracking-widest text-[#8C3B2B] dark:text-[#C86B56]">
            Reader Desk
          </p>
          <h1 className="mt-2 font-serif text-4xl font-medium">Contact Us</h1>
          <p className="mt-2 text-sm text-[#5C564E] dark:text-[#A8A39B]">
            Questions about an edition, special import request, institutional order, or existing
            delivery? Write to us directly.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-5">
            <Card>
              <CardContent className="space-y-5 p-6 text-sm">
                <div className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-4 w-4 text-[#8C3B2B] dark:text-[#C86B56]" strokeWidth={1.75} />
                  <div>
                    <p className="font-medium">Flagship Bookshop</p>
                    <p className="text-xs text-[#78716A]">
                      House 42, Road 11, Banani, Dhaka 1213, Bangladesh
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Phone className="mt-0.5 h-4 w-4 text-[#8C3B2B] dark:text-[#C86B56]" strokeWidth={1.75} />
                  <div>
                    <p className="font-medium">Telephone</p>
                    <p className="font-mono text-xs text-[#78716A]">+880 1711-204501</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Mail className="mt-0.5 h-4 w-4 text-[#8C3B2B] dark:text-[#C86B56]" strokeWidth={1.75} />
                  <div>
                    <p className="font-medium">Electronic Mail</p>
                    <p className="font-mono text-xs text-[#78716A]">hello@folioandspine.com</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Clock className="mt-0.5 h-4 w-4 text-[#8C3B2B] dark:text-[#C86B56]" strokeWidth={1.75} />
                  <div>
                    <p className="font-medium">Reading Room Hours</p>
                    <p className="text-xs text-[#78716A]">Saturday – Thursday, 10:00 – 21:00</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <Card className="lg:col-span-7">
            <CardHeader>
              <CardTitle>Send a Note</CardTitle>
            </CardHeader>
            <CardContent>
              {submitted ? (
                <div className="py-10 text-center">
                  <p className="font-serif text-xl font-medium">Thank you for writing to us.</p>
                  <p className="mt-2 text-sm text-[#78716A]">
                    Your inquiry has been logged at our reader desk. We typically respond within
                    one business day.
                  </p>
                  <Button
                    variant="outline"
                    size="sm"
                    className="mt-5"
                    onClick={() => setSubmitted(false)}
                  >
                    Send Another Message
                  </Button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <Input
                      label="Your Name"
                      required
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                    />
                    <Input
                      label="Email Address"
                      type="email"
                      required
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                    />
                  </div>
                  <Input
                    label="Subject"
                    required
                    value={form.subject}
                    onChange={(e) => setForm({ ...form, subject: e.target.value })}
                    placeholder="e.g. Special import inquiry or order question"
                  />
                  <Textarea
                    label="Message"
                    required
                    rows={5}
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    placeholder="Write your message here..."
                  />
                  <Button type="submit" size="lg" loading={submitting}>
                    Send Message
                  </Button>
                </form>
              )}
            </CardContent>
          </Card>
        </div>
      </main>
      <StoreFooter />
    </div>
  );
}
