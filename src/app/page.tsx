import Hero from './components/home/Hero';
import LocationTag from './components/home/LocationTag';
import SocialIcons from './components/home/SocialIcons';
import LinkButtons from './components/home/LinkButtons';
import Footer from './components/common/Footer';

export default function HomePage() {
  const currentLocation = { city: 'Dublin', countryCode: 'IE' };

  return (
    <main className="bg-[#0f0f11] text-white min-h-screen flex flex-col items-center px-4 py-12 text-center">
      <Hero />
      <LocationTag city={currentLocation.city} countryCode={currentLocation.countryCode} />
      <SocialIcons />
      <LinkButtons />
      <Footer />
    </main>
  );
}
