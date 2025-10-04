import CafePage from "./Cafe";
import BackLink from '../../components/common/BackLink';
import Pricing from "@/app/components/services/Pricing";
import ContactForm from "@/app/components/services/ContactForm";
import Footer from "@/app/components/common/Footer";
import FAQ from "@/app/components/services/FAQ";
import Image from 'next/image';

import cafe1 from "../../../../public/examples/cafe-1.jpg";
import cafe2 from "../../../../public/examples/cafe-2.jpg";
import cafe3 from "../../../../public/examples/cafe-3.jpg";

export const metadata = {
  title: "Cafe Website Example - Built by Jake.ie",
  description: "A fast, mobile-friendly one-page website made for local cafes. Designed to show your vibe, share your menu, and get more people through the door — built by Jake.ie.",
};

const features = [
  {
    title: "Look Professional at First Glance",
    text: "First impressions matter. A polished site shows you care. Google reviews and live Instagram feeds builds trust with social proof.",
    image: cafe2,
    bg: "from-yellow-100 via-red-100 to-pink-200",
    layout: "splitEven",
  },
  {
    title: "Everything in One Place",
    text: "Most people check your site on their phone. A one-page layout puts everything they need right in front of them. Just scroll and go. It's faster and gets more people through the door.",
    image: cafe1,
    bg: "from-emerald-50 via-emerald-100 to-lime-50",
    layout: "splitEven",
  },
  {
    title: "Turn Clicks into Customers",
    text: "Getting found is step one, getting chosen is what matters. Your website highlights what makes you unique: your coffee, your space, your story. Designed to feel like you, and built to convert.",
    image: cafe3,
    bg: "from-orange-100 via-yellow-100 to-red-200",
    layout: "splitEven",
  },
];

export default function Page() {
  return (
    <div className="bg-[#0f0f11] text-white min-h-screen px-6 pt-12 space-y-10 sm:space-y-20">

      <BackLink href="/services" label="Back to Services" />

      {/* Hero */}
      <section className="max-w-2xl mx-auto pt-10">
        <h1 className="text-5xl font-semibold mb-4">Brewing up a professional website</h1>
        <p className="text-gray-400 text-lg">
          Your cafe's vibe matters and it should show up online. We build colourful, mobile-friendly one-page websites that help people find you, check your menu and pop in. View our example website below.
        </p>
      </section>

      {/* Feature Blocks with Layout Variation */}
      {features.map((feature, i) => (
        <section key={i} className="-mx-6 sm:mx-auto px-0">
          <div
            className={`
              bg-gradient-to-br ${feature.bg} text-black rounded-none sm:rounded-2xl overflow-hidden shadow-xl 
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
                  <h3 className="text-2xl md:text-3xl font-semibold text-neutral-900 mb-3">
                    {feature.title}
                  </h3>
                  <p className="text-base md:text-lg text-neutral-700 leading-relaxed">
                    {feature.text}
                  </p>
                </div>
                </>
              );
            })()}
          </div>
        </section>
      ))}

      {/* Framed Example Site */}
      <div className="-mx-6 w-screen sm:mx-auto sm:max-w-6xl sm:border sm:border-gray-700 rounded-2xl overflow-hidden shadow-lg">
        <CafePage />
      </div>
      <Pricing />
      <ContactForm />
      <FAQ />
      <Footer />
    </div>
  );
}
