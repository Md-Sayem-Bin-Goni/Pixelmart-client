import type { Metadata } from "next";
import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { AppShell } from "@/components/layout/AppShell";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  weight: ["500", "600", "700", "800"],
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "PixelMart — Curated Digital Product Marketplace",
  description:
    "Vetted UI kits, Next.js templates, icon libraries, 3D assets, and typefaces from independent creators.",
  icons: {
    icon: [
      {
        url: "/icon",
        type: "image/png",
        sizes: "64x64",
      },
    ],
    apple: [
      {
        url: "/apple-icon",
        type: "image/png",
        sizes: "180x180",
      },
    ],
  },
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
      className={`${jakarta.variable} ${inter.variable}`}
    >
      <body className="min-h-screen bg-[#FAFAFA] text-[#09090B] font-sans antialiased transition-colors duration-150 dark:bg-[#0A0A0C] dark:text-[#F4F4F5]">
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
