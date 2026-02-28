import type { Metadata } from "next";
import Hero from '@/components/home/Hero';
import LocationTag from '@/components/home/LocationTag';
import SocialIcons from '@/components/home/SocialIcons';
import LinkButtons from '@/components/home/LinkButtons';
import Footer from '@/components/common/Footer';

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
  const currentLocation = { city: 'Florida', countryCode: 'US' };

  return (
    <main className="relative overflow-hidden text-white min-h-screen flex flex-col items-center px-4 py-12 text-center">
      <div className="color-bg color-bg1"></div>
      <div className="color-bg color-bg2"></div>
      <div className="color-bg color-bg3"></div>

      <Hero />
      <LocationTag city={currentLocation.city} countryCode={currentLocation.countryCode} />
      <SocialIcons />
      <LinkButtons />
      <Footer />
    </main>
  );
}
