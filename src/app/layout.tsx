import type { Metadata } from "next";
import "./globals.css";
import Script from "next/script";

export const metadata: Metadata = {
  metadataBase: new URL("https://jake.ie"),
  title: {
    default: "Jake McDermott",
    template: "%s - Jake.ie",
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
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* Apply saved theme before first paint to prevent flash */}
        <script dangerouslySetInnerHTML={{ __html: `
          (function() {
            try {
              var t = localStorage.getItem('theme');
              document.documentElement.classList.add(t === 'sakura' ? 'sakura' : 'dark');
            } catch(e) {
              document.documentElement.classList.add('dark');
            }
          })();
        `}} />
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
        <link rel="alternate" type="application/rss+xml" title="Jake McDermott" href="/feed.xml" />
        <link rel="icon" type="image/png" href="/favicon-96x96.png" sizes="96x96" />
        <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
        <link rel="shortcut icon" href="/favicon.ico" />
        <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png" />
        <meta name="apple-mobile-web-app-title" content="Jake.ie" />
        <link rel="manifest" href="/site.webmanifest" />

      </head>
      <body
        className={`antialiased`}
      >
        <div className="color-bg color-bg1"></div>
        <div className="color-bg color-bg2"></div>
        <div className="color-bg color-bg3"></div>
        {children}
      </body>
    </html>
  );
}
