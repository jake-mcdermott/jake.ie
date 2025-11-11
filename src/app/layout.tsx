import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Comic_Neue, Shadows_Into_Light, Dela_Gothic_One, Fjalla_One } from "next/font/google";
import "./globals.css";
import Script from "next/script";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const comic = Comic_Neue({
  weight: "700", // or "400" if you want regular
  subsets: ["latin"],
  variable: "--font-cartoon",
});

const shadows = Shadows_Into_Light({
  weight: "400", 
  subsets: ["latin"],
  variable: "--font-yoga",
});

const gothic = Dela_Gothic_One({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-japanese",
});

const fjalla = Fjalla_One({
  subsets: ['latin'],
  weight: '400',
  variable: '--font-fjalla',
});

export const metadata: Metadata = {
  metadataBase: new URL("https://jake.ie"),
  title: {
    default: "Jake McDermott",
    template: "%s – Jake.ie",
  },
  description: "The personal projects of Jake McDermott",
  icons: {
    icon: [
      { url: "/favicon-96x96.png", sizes: "96x96", type: "image/png" },
      { url: "/favicon.svg", type: "image/svg+xml" },
      { url: "/favicon.ico", rel: "shortcut icon" },
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180" }],
  },
  manifest: "/site.webmanifest",
  applicationName: "Jake.ie",
  robots: { index: true, follow: true },
  themeColor: "#000000",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
      <Script
          src="https://www.googletagmanager.com/gtag/js?id=G-MDR900J4V9"
          strategy="afterInteractive"
        />
        <Script id="google-analytics" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', 'G-MDR900J4V9');
          `}
        </Script>
        <link rel="icon" type="image/png" href="/favicon-96x96.png" sizes="96x96" />
        <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
        <link rel="shortcut icon" href="/favicon.ico" />
        <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png" />
        <meta name="apple-mobile-web-app-title" content="Jake.ie" />
        <link rel="manifest" href="/site.webmanifest" />
        <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" integrity="sha256-p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoHS5obTRR9BMY=" crossOrigin=""/>

      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} ${comic.variable} ${shadows.variable} ${gothic.variable} ${fjalla.variable} antialiased`}
      >
        <span className={`${fjalla.className} hidden`}>.</span>
        {children}
      </body>
    </html>
  );
}
