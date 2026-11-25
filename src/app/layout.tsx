import type { Metadata, Viewport } from "next";
import { Geist_Mono, Plus_Jakarta_Sans, Geist } from "next/font/google";
import { Providers } from "@/components/providers";
import "./globals.css";
import { cn } from "@/lib/utils";

const geist = Geist({subsets:['latin'],variable:'--font-sans'});

const appFont = Plus_Jakarta_Sans({
  variable: "--font-app",
  subsets: ["latin", "vietnamese"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Balitex HR",
  description: "Employee records, timekeeping, leave, career path, and performance reviews.",
  manifest: "/manifest.webmanifest",
};

export const viewport: Viewport = {
  themeColor: "#fafafa",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi" data-scroll-behavior="smooth" className={cn("h-full", "antialiased", appFont.variable, geistMono.variable, "font-sans", geist.variable)}>
      <body className="min-h-full font-sans text-sm leading-relaxed">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}