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
    default: "SisiWear - Ladies Store in Nigeria | Wigs, Clothes, Nails & Beauty",
    template: "%s | SisiWear",
  },
  description:
    "Shop wigs, women's clothes, press-on nails, shoes, bags and beauty products for ladies in Nigeria. Affordable prices, order online on SisiWear with nationwide delivery.",
  keywords: [
    "ladies store Nigeria",
    "wigs in Nigeria",
    "bone straight wig",
    "women's clothes Nigeria",
    "press-on nails",
    "ladies bags",
    "beauty products Nigeria",
  ],
  alternates: {
    canonical: "https://sisiwear.com.ng/",
  },
  icons: {
    icon: favicon.src,
    apple: favicon.src,
  },
  manifest: "/manifest.json",
  applicationName: "SisiWear",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "SisiWear",
  },
  robots: {
    index: true,
    follow: true,
  },
  openGraph: {
    type: "website",
    siteName: "SisiWear",
    title: "SisiWear - Ladies Store in Nigeria | Wigs, Clothes, Nails & Beauty",
    description:
      "Shop wigs, clothes, nails, bags and beauty products for ladies in Nigeria. Nationwide delivery.",
    url: "https://sisiwear.com.ng/",
    images: [
      {
        url: "https://sisiwear.com.ng/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "SisiWear ladies fashion, wigs and beauty store",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "SisiWear - Ladies Store in Nigeria | Wigs, Clothes, Nails & Beauty",
    description:
      "Shop wigs, clothes, nails, bags and beauty products for ladies in Nigeria. Nationwide delivery.",
    images: ["https://sisiwear.com.ng/og-image.jpg"],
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
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@graph": [
                {
                  "@type": "WebSite",
                  "@id": "https://sisiwear.com.ng/#website",
                  url: "https://sisiwear.com.ng/",
                  name: "SisiWear",
                  description:
                    "Ladies store in Nigeria for wigs, clothes, nails, shoes, bags and beauty products.",
                  inLanguage: "en-NG",
                  publisher: {
                    "@id": "https://sisiwear.com.ng/#organization",
                  },
                },
                {
                  "@type": "OnlineStore",
                  "@id": "https://sisiwear.com.ng/#organization",
                  name: "SisiWear",
                  url: "https://sisiwear.com.ng/",
                  logo: "https://sisiwear.com.ng/logo/favicon.png",
                  image: "https://sisiwear.com.ng/og-image.jpg",
                  description:
                    "SisiWear is a ladies-only store for wigs, clothes, press-on nails, shoes, bags, jewelry, beauty and fashion accessories.",
                  areaServed: "NG",
                  telephone: "+2348119825334",
                  hasMap: "https://sisiwear.com.ng/",
                  sameAs: [],
                },
              ],
            }),
          }}
        />
        <TopBar />
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
        <WhatsAppButton />
      </body>
    </html>
  );
}