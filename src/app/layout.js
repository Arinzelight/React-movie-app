import Script from "next/script";
import { Montserrat } from "next/font/google";
import Container from "@mui/material/Container";
import "react-alice-carousel/lib/alice-carousel.css";
import "./globals.css";
import Footer from "@/components/Footer/Footer";
import Header from "@/components/header/Header";
import SimpleBottomNavigation from "@/components/MainNav";
import EmotionRegistry from "@/components/providers/EmotionRegistry";
import KeyboardShortcuts from "@/components/providers/KeyboardShortcuts";
import { SITE } from "@/config/config";

const montserrat = Montserrat({
  subsets: ["latin"],
  weight: ["100"],
  display: "swap",
  variable: "--font-montserrat",
});

export const metadata = {
  metadataBase: new URL(SITE.url),
  title: {
    default: `${SITE.name} – Trending Movies, TV Series & Where to Watch`,
    template: `%s | ${SITE.name}`,
  },
  description: SITE.description,
  applicationName: SITE.name,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: SITE.name,
    title: SITE.name,
    description: SITE.description,
    url: "/",
  },
  twitter: { card: "summary_large_image" },
  icons: { icon: "/icon.png", apple: "/logo192.png" },
  manifest: "/manifest.json",
  ...(SITE.adsenseClient && {
    other: { "google-adsense-account": SITE.adsenseClient },
  }),
};

export const viewport = {
  themeColor: "#1a1a2b",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={montserrat.variable}>
      <body>
        <EmotionRegistry>
          <KeyboardShortcuts />
          <Header />
          <div className="app">
            <Container>
              <main>{children}</main>
              <Footer />
            </Container>
          </div>
          <SimpleBottomNavigation />
        </EmotionRegistry>
        {SITE.adsenseClient && (
          <Script
            async
            strategy="afterInteractive"
            crossOrigin="anonymous"
            src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${SITE.adsenseClient}`}
          />
        )}
      </body>
    </html>
  );
}
