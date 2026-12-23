import type { Metadata, Viewport } from "next";
import { Ubuntu } from "next/font/google";
import "./globals.css";
import { TopBar } from "@/components/layout/TopBar";
import { Header } from "@/components/layout/Header";
import { FeaturesBar } from "@/components/layout/FeaturesBar";
import { Footer } from "@/components/layout/Footer";
import { WhatsAppButton } from "@/components/layout/WhatsAppButton";

const ubuntu = Ubuntu({
  subsets: ["latin"],
  weight: ["300", "400", "500", "700"],
  variable: "--font-ubuntu",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "LUXE HER | Hair, Wigs, Shoes, Bags, Makeup & Beauty Store in Lagos",
    template: "%s | LUXE HER",
  },
  description:
    "Shop hair, wigs, shoes, bags, makeup, skincare, underwear and female fashion in Nigeria. Pay Before Delivery. Fast delivery nationwide.",
  manifest: "/manifest.json",
  applicationName: "LUXE HER",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "LUXE HER",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export const viewport: Viewport = {
  themeColor: "#D96C7B",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
       data-scroll-behavior="smooth"
      className={ubuntu.variable}
    >
      <body className="antialiased bg-luxe-cream text-luxe-ink min-h-dvh flex flex-col">
        <TopBar />
        <Header />
        <main className="flex-1">{children}</main>
        <FeaturesBar />
        <Footer />
        <WhatsAppButton />
      </body>
    </html>
  );
}