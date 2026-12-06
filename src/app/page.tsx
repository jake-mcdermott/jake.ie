import type { Metadata } from "next";
import Hero from '@/components/home/Hero';
import LocationTag from '@/components/home/LocationTag';
import LinkButtons from '@/components/home/LinkButtons';
import Footer from '@/components/common/Footer';
import Header from '@/components/common/Header';

const DESCRIPTION =
  "Jake McDermott, Technical Lead at Apata in Dublin. Projects include a live Irish Rail train map and a punctuality page built from its data.";

export const metadata: Metadata = {
  title: { absolute: "Jake McDermott, Technical Lead in Dublin" },
  description: DESCRIPTION,
  alternates: { canonical: "/" },
  openGraph: {
    title: "Jake McDermott",
    description: DESCRIPTION,
    url: "/",
    type: "profile",
    siteName: "Jake.ie",
    images: ["/blueman.jpg"],
  },
  twitter: {
    card: "summary_large_image",
    title: "Jake McDermott",
    description: DESCRIPTION,
    images: ["/blueman.jpg"],
  },
};

// Tells search engines who the site is about and which profiles are the same
// person, which helps a search for the name show the right links.
const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: "Jake McDermott",
  url: "https://jake.ie",
  image: "https://jake.ie/web-app-manifest-512x512.png",
  jobTitle: "Technical Lead",
  worksFor: { "@type": "Organization", name: "Apata", url: "https://apata.io" },
  address: { "@type": "PostalAddress", addressLocality: "Dublin", addressCountry: "IE" },
  alumniOf: { "@type": "CollegeOrUniversity", name: "Maynooth University" },
  sameAs: [
    "https://github.com/jake-mcdermott",
    "https://www.linkedin.com/in/jake-mcdermott-661107439/",
    "https://bsky.app/profile/jake.ie",
  ],
};

export default function HomePage() {
  const currentLocation = { city: 'Dublin', countryCode: 'IE' };

  return (
    <div className="min-h-screen flex flex-col">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }} />
      {/* On the home page the header is empty (the name is in the page), so on a
          phone it's just 52px of blank space: show it from sm up only. */}
      <div className="hidden sm:block">
        <Header hideName />
      </div>

      {/* Weighted towards the top rather than centred, so tall screens don't
          leave the page floating between two empty bands. On a phone, just a
          small gap above the photo. */}
      <main className="page-content flex-1 flex flex-col items-center px-5 pt-10 sm:pt-[clamp(1.5rem,9vh,6rem)] pb-12 text-center relative z-10">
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
