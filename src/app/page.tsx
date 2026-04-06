import type { Metadata } from "next";
import Hero from '@/components/home/Hero';
import LocationTag from '@/components/home/LocationTag';
import SocialIcons from '@/components/home/SocialIcons';
import LinkButtons from '@/components/home/LinkButtons';
import Footer from '@/components/common/Footer';
import Header from '@/components/common/Header';

export const metadata: Metadata = {
  title: "Jake McDermott's Homepage",
  description: "Personal site and links for Jake.",
  alternates: { canonical: "/" },
  openGraph: {
    title: "Jake.ie",
    description: "Personal site and links for Jake.",
    url: "/",
    type: "website",
    siteName: "Jake.ie",
    images: ["/blueman.jpg"],
  },
  twitter: {
    card: "summary_large_image",
    title: "Jake.ie",
    description: "Personal site and links for Jake.",
    images: ["/blueman.jpg"],
  },
};

export default function HomePage() {
  const currentLocation = { city: 'Dublin', countryCode: 'IE' };

  return (
    <div className="min-h-screen flex flex-col">
      <div className="color-bg color-bg1"></div>
      <div className="color-bg color-bg2"></div>
      <div className="color-bg color-bg3"></div>

      <Header />

      <main className="flex-1 flex flex-col items-center justify-center px-4 py-8 pt-16 sm:pt-20 text-center relative z-10">
        <Hero />
        <LocationTag city={currentLocation.city} countryCode={currentLocation.countryCode} />
        <SocialIcons />
        <LinkButtons />
      </main>

      <Footer />
    </div>
  );
}
