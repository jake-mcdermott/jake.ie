import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Comic_Neue, Shadows_Into_Light, Dela_Gothic_One, Fjalla_One } from "next/font/google";
import "./globals.css";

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
  title: "Jake McDermott",
  description: "A growth fueled, rapidly expanding global megacorp",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="icon" type="image/png" href="/favicon-96x96.png" sizes="96x96" />
        <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
        <link rel="shortcut icon" href="/favicon.ico" />
        <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png" />
        <meta name="apple-mobile-web-app-title" content="Jake.ie" />
        <link rel="manifest" href="/site.webmanifest" />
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
