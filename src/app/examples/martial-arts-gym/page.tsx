import BJJGymPage from "./MartialArtsGym";
import BackLink from '../../components/common/BackLink';
import Pricing from "@/app/components/services/Pricing";
import ContactForm from "@/app/components/services/ContactForm";
import FAQ from "@/app/components/services/FAQ";
import Footer from "@/app/components/common/Footer";
import Image from 'next/image';

import gym1 from "../../../../public/examples/bjj-1.jpg";
import gym2 from "../../../../public/examples/bjj-2.jpg";
import gym3 from "../../../../public/examples/bjj-3.jpg";

const features = [
  {
    title: "Make a Strong First Impression",
    text: "Visitors judge fast. A clean, focused site builds trust and gets more people walking through your doors.",
    image: gym2,
    bg: "bg-[#1a1a1a]", // deep charcoal
    layout: "imageLarge",
  },
  {
    title: "Everything in One Scroll",
    text: "Class times, instructor bios, location and contact - no tabs, no confusion. Just everything people need in one simple scroll.",
    image: gym1,
    bg: "bg-[#2c1d1d]", // dark red-brown (like a dojo mat or belt)
    layout: "imageLarge",
  },
  {
    title: "Turn Visitors Into Members",
    text: "Your site is built to convert - with callouts to WhatsApp, trial signups and direct calls. Fast, responsive, and made to get results.",
    image: gym3,
    bg: "bg-[#1d2a2f]", // slate blue/gray (cool discipline vibe)
    layout: "imageLarge",
  },
];

export const metadata = {
  title: "Martial Arts Gym Website Example - Built by Jake.ie",
  description: "A bold, mobile-friendly one-page website designed for martial arts gyms. Showcase your classes, instructors and location — built to get more sign-ups. Made by Jake.ie.",
};

export default function Page() {
  return (
    <div className="bg-[#0f0f11] text-white min-h-screen px-6 pt-12 space-y-10 sm:space-y-20">
      <BackLink href="/services" label="Back to Services" />

      {/* Hero */}
      <section className="max-w-2xl mx-auto pt-10">
        <h1 className="text-5xl font-semibold mb-4">A gym website that hits hard</h1>
        <p className="text-gray-400 text-lg">
          Whether you're running BJJ, MMA or Muay Thai - your site should be as sharp and direct as your training.
          Built for mobile, fast to load and focused on getting people through the door. View our example website below.
        </p>
      </section>

      {/* Feature Blocks */}
      {features.map((feature, i) => (
        <section key={i} className="-mx-6 sm:mx-auto px-0">
          <div
            className={`
              ${feature.bg} text-white rounded-none sm:rounded-2xl overflow-hidden shadow-xl 
              max-w-screen-lg mx-auto 
              flex flex-col md:flex-row ${i % 2 === 1 ? 'md:flex-row-reverse' : ''}
            `}
          >
            {(() => {
              let imageWidth = 'md:w-1/2';
              let textWidth = 'md:w-1/2';

              if (feature.layout === 'imageLarge') {
                imageWidth = 'md:w-2/3';
                textWidth = 'md:w-1/3';
              } else if (feature.layout === 'textLarge') {
                imageWidth = 'md:w-1/3';
                textWidth = 'md:w-2/3';
              }

              return (
                <>
                  {/* Image */}
                  <div className={`${imageWidth} h-48 md:h-[280px] relative`}>
                    <Image
                      src={feature.image}
                      alt={feature.title}
                      fill
                      priority={i === 0}
                      loading={i === 0 ? "eager" : "lazy"}
                      placeholder="blur"
                      className="object-cover transition-opacity duration-700 ease-out"
                    />
                  </div>

                  {/* Text */}
                  <div className={`p-4 md:p-8 flex flex-col justify-start ${textWidth}`}>
                    <h3 className="text-2xl md:text-3xl font-semibold mb-3">
                      {feature.title}
                    </h3>
                    <p className="text-base md:text-lg leading-relaxed text-gray-300">
                      {feature.text}
                    </p>
                  </div>
                </>
              );
            })()}
          </div>
        </section>
      ))}

    <div className="-mx-6 w-screen sm:mx-auto sm:max-w-6xl sm:border sm:border-gray-700 rounded-2xl overflow-hidden shadow-lg">
      <BJJGymPage />
    </div>
      <Pricing />
      <ContactForm />
      <FAQ />
      <Footer />
    </div>
  );
}
