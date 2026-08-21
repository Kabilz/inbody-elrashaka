import type { Metadata } from "next";
import "./globals.css";
import { AuthProvider } from "@/context/AuthContext";
import { CartProvider } from "@/context/CartContext";
import FloatingButtons from "@/components/ui/FloatingButtons";
import MobileBottomNav from "@/components/layout/MobileBottomNav";

export const metadata: Metadata = {
  title: "متجر روح الرشاقة - Rouh AlRashaka Store",
  description: "مركز علاج السمنة والنحافة الشديدة. يضم خبراء تغذية متخصصين ومنتجات عالمية تساعدك في الوصول إلى وزنك المثالي.",
  icons: {
    icon: "/logo.png",
  }
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ar" dir="rtl">
      <head>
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
