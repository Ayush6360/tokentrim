import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { siteUrl } from "@/lib/site";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const description =
  "See how much you could save on your LLM API bill with caching, batching, routing and cheaper models that meet your quality bar.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: "TokenTrim: LLM API cost optimizer",
  description,
  openGraph: { title: "TokenTrim: LLM API cost optimizer", description, type: "website" },
  twitter: { card: "summary_large_image", title: "TokenTrim: LLM API cost optimizer", description },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
