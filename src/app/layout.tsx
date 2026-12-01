import type { Metadata, Viewport } from "next";
import { Cairo } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/context/AuthContext";
import { CartProvider } from "@/context/CartContext";
import FloatingButtons from "@/components/ui/FloatingButtons";
import MobileBottomNav from "@/components/layout/MobileBottomNav";
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/lib/site";

// Self-hosted by Next: no render-blocking request to Google Fonts.
const cairo = Cairo({
  subsets: ["arabic", "latin"],
  weight: ["400", "600", "700", "800", "900"],
  variable: "--font-cairo",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: `متجر ${SITE_NAME} | منتجات التنحيف والتغذية الصحية`, template: `%s | ${SITE_NAME}` },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  keywords: ["روح الرشاقة", "منتجات تنحيف", "طرد السوائل", "تنظيف القولون", "مكملات غذائية", "سناكس صحية", "فحص InBody", "خبراء تغذية", "السعودية"],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "ar_SA",
    siteName: SITE_NAME,
    title: `متجر ${SITE_NAME}`,
    description: SITE_DESCRIPTION,
    images: [{ url: "/logo.png", alt: SITE_NAME }],
  },
  twitter: { card: "summary", title: `متجر ${SITE_NAME}`, description: SITE_DESCRIPTION, images: ["/logo.png"] },
  icons: { icon: "/logo.png", apple: "/logo.png" },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: "#4e7a27",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ar" dir="rtl" className={cairo.variable}>
      <head>
        <link rel="preconnect" href="https://cdnjs.cloudflare.com" crossOrigin="" />
        <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.0/css/all.min.css" />
      </head>
      <body>
        <AuthProvider>
          <CartProvider>
            {children}
            <FloatingButtons />
            <MobileBottomNav />
          </CartProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
