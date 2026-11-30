import type { Metadata } from "next";
import "./globals.css";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { CartProvider } from "@/components/cart";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: { default: "xconscience — portal de expansão da consciência", template: "%s · xconscience" },
  description:
    "Artigos, eBooks e vídeos sobre consciência, filosofia, espiritualidade e ciência — coletados, organizados e curados em um só lugar.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body className="min-h-screen antialiased">
        <CartProvider>
          <Header />
          <main>{children}</main>
          <Footer />
        </CartProvider>
      </body>
    </html>
  );
}
