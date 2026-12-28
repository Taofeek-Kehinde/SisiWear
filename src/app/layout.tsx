import type { Metadata, Viewport } from "next";
import { Ubuntu } from "next/font/google";
import "./globals.css";
import { TopBar } from "@/components/layout/TopBar";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { WhatsAppButton } from "@/components/layout/WhatsAppButton";
import favicon from "../../public/logo/favicon.png";

const ubuntu = Ubuntu({
  subsets: ["latin"],
  weight: ["300", "400", "500", "700"],
  variable: "--font-ubuntu",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Bliss Wear | Hair, Wigs, Shoes, Bags, Makeup & Beauty Store in Lagos",
    template: "%s | Bliss Wear",
  },
  description:
    "Shop hair, wigs, shoes, bags, makeup, skincare, underwear and female fashion in Nigeria. Pay Before Delivery. Fast delivery nationwide.",
  icons: {
    icon: favicon.src,
    apple: favicon.src,
  },
  manifest: "/manifest.json",
  applicationName: "Bliss Wear",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Bliss Wear",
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
        <Footer />
        <WhatsAppButton />
      </body>
    </html>
  );
}