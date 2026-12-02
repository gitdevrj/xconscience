import type { Metadata, Viewport } from "next";
import "@fontsource/eb-garamond/400.css";
import "@fontsource/eb-garamond/400-italic.css";
import "@fontsource/jetbrains-mono/300.css";
import "@fontsource/jetbrains-mono/400.css";
import "@fontsource-variable/inter";
import "./globals.css";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { CartProvider } from "@/components/cart";
import { Atmosphere } from "@/components/Atmosphere";
import { Gate } from "@/components/Gate";
import { SoundToggle } from "@/components/SoundToggle";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
  openGraph: { siteName: "xconscience", locale: "pt_BR", type: "website" },
  title: { default: "xconscience", template: "%s · xconscience" },
  description:
    "Artigos, eBooks e vídeos sobre consciência, filosofia, espiritualidade e ciência — coletados, organizados e curados em um só lugar.",
};

export const viewport: Viewport = { themeColor: "#050506" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" suppressHydrationWarning>
      <head>
        {/* Se o véu já foi levantado nesta sessão, some com ele antes da primeira pintura */}
        <script
          dangerouslySetInnerHTML={{
            __html: `try{if(sessionStorage.getItem("xc_veil"))document.documentElement.dataset.veil="lifted"}catch(e){}`,
          }}
        />
      </head>
      <body className="min-h-screen antialiased">
        <Atmosphere />
        <Gate />
        <SoundToggle />
        <CartProvider>
          <div className="relative z-10 flex min-h-screen flex-col">
            <Header />
            <main className="flex-1">{children}</main>
            <Footer />
          </div>
        </CartProvider>
      </body>
    </html>
  );
}
