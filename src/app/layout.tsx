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
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#121212" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* Apply the theme before first paint, to prevent a flash: the visitor's saved
            choice, else their device's own light or dark setting. */}
        <script dangerouslySetInnerHTML={{ __html: `
          (function() {
            var t = null;
            try { t = localStorage.getItem('theme'); } catch(e) {}
            if (t !== 'dark' && t !== 'sakura') {
              t = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'sakura';
            }
            document.documentElement.classList.add(t);
          })();
        `}} />
        {/* The train map is its own app (not a Next.js page), so a click on it is a full
            page load. Chrome and Edge start loading it in the background as soon as a
            visitor hovers or presses on a link to it, so it opens instantly. Other
            browsers ignore this. */}
        <script type="speculationrules" dangerouslySetInnerHTML={{ __html: JSON.stringify({
          prerender: [{ where: { href_matches: "/trains*" }, eagerness: "moderate" }],
        }) }} />
      </head>
      <body className="antialiased">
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
