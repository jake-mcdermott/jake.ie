import type { Metadata } from "next";
import Hero from '@/components/home/Hero';
import LocationTag from '@/components/home/LocationTag';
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
      <Header hideName />

      {/* Weighted towards the top rather than centred, so tall screens don't
          leave the page floating between two empty bands. */}
      <main className="page-content flex-1 flex flex-col items-center px-5 pt-[clamp(1.5rem,9vh,6rem)] pb-12 text-center relative z-10">
        {/* Who: photo, name, line, location, kept close together */}
        <Hero />
        <LocationTag city={currentLocation.city} countryCode={currentLocation.countryCode} />

        {/* What: the projects, after a clear break */}
        <LinkButtons />
      </main>

      <Footer />
    </div>
  );
}
