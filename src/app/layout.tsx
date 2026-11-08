import type { Metadata, Viewport } from "next";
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
  appleWebApp: { title: "Jake.ie" },
  robots: { index: true, follow: true },
};

// themeColor belongs here, not in metadata (Next.js warns otherwise).
export const viewport: Viewport = {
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
      </head>
      <body className="antialiased">
        <div className="color-bg color-bg1"></div>
        <div className="color-bg color-bg2"></div>
        <div className="color-bg color-bg3"></div>
        {children}

        {/* Analytics loads once the page is idle, so it never competes with the page itself. */}
        <Script src="https://www.googletagmanager.com/gtag/js?id=G-MDR900J4V9" strategy="lazyOnload" />
        <Script id="google-analytics" strategy="lazyOnload">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', 'G-MDR900J4V9');
          `}
        </Script>
      </body>
    </html>
  );
}
