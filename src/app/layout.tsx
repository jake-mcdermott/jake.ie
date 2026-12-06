import type { Metadata, Viewport } from "next";
import "./globals.css";
import { inter } from "@/components/common/fonts";
import Script from "next/script";

export const metadata: Metadata = {
  metadataBase: new URL("https://jake.ie"),
  title: {
    default: "Jake McDermott",
    template: "%s - Jake.ie",
  },
  description: "Jake McDermott, Technical Lead at Apata in Dublin. Projects include a live Irish Rail train map and a punctuality page built from its data.",
  authors: [{ name: "Jake McDermott", url: "https://jake.ie" }],
  openGraph: { siteName: "Jake.ie", locale: "en_IE", type: "website" },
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
  themeColor: "#121212",
  colorScheme: "dark",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`dark ${inter.variable}`} suppressHydrationWarning>
      <head>
        {/* The train map is its own app (not a Next.js page), so a click on it is a full
            page load. Chrome and Edge fetch its page as soon as a jake.ie page loads, and
            fully load it in the background when a visitor hovers or presses on a link to
            it, so it opens instantly. Other browsers ignore this. */}
        <script type="speculationrules" dangerouslySetInnerHTML={{ __html: JSON.stringify({
          prefetch: [{ where: { href_matches: "/trains*" }, eagerness: "eager" }],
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
