import type { Metadata } from "next";
import { Inter, Newsreader, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/providers";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const newsreader = Newsreader({
  subsets: ["latin"],
  variable: "--font-serif",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Folio & Spine — Independent Bookshop & Bookstore ERP",
    template: "%s | Folio & Spine",
  },
  description:
    "Curated literary editions, independent bookshop storefront, and integrated bookstore retail operations.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${inter.variable} ${newsreader.variable} ${jetbrainsMono.variable}`}
    >
      <body className="min-h-screen antialiased selection:bg-[#8C3B2B]/15 selection:text-[#8C3B2B] dark:selection:bg-[#C86B56]/25 dark:selection:text-[#F1EFEA]">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
