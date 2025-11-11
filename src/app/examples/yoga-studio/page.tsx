import YogaStudioPage from './YogaStudio';
import BackLink from '../../components/common/BackLink';
import Pricing from '@/app/components/services/Pricing';
import ContactForm from '@/app/components/services/ContactForm';
import FAQ from '@/app/components/services/FAQ';
import Footer from '@/app/components/common/Footer';
import Image from 'next/image';

import yoga1 from "../../../../public/examples/yoga-1.jpg";
import yoga2 from "../../../../public/examples/yoga-2.jpg";
import yoga3 from "../../../../public/examples/yoga-3.jpg";

const features = [
  {
    title: "Set the Tone Before They Arrive",
    text: "First impressions matter and your website is where the connection begins. A well-designed site reflects the atmosphere of your studio and welcomes new clients before they step in the door.",
    image: yoga2,
    bg: "bg-[#f1f5f0]", // light sage green / neutral calm
    layout: "splitEven",
  },
  {
    title: "Simple, Scrollable, Effortless",
    text: "No complex menus or clutter. Just your class schedule, instructor bios, pricing and location - all in one soft-flowing layout that works perfectly on mobile.",
    image: yoga1,
    bg: "bg-[#e7dfd8]", // soft earthy beige
    layout: "splitEven",
  },
  {
    title: "Encourage Sign-Ups with Ease",
    text: "Whether it's a free trial, WhatsApp inquiry or booking call - your site guides visitors toward becoming clients. Clean design, clear calls to action and calm confidence.",
    image: yoga3,
    bg: "bg-[#d9e4dc]", // soft pastel green
    layout: "spli",
  },
];

export const metadata = {
  title: "Yoga Studio Website Example - Built by Jake.ie",
  description:
    "A peaceful, mobile-optimized one-page website designed for yoga studios and teachers. Showcase your space, class schedule and teachers in a layout built for calm conversions. Created by Jake.ie.",
};

export default function Page() {
  return (
    <div className="bg-[#fafaf9] text-gray-800 min-h-screen px-6 pt-12 space-y-10 sm:space-y-20">
      <BackLink href="/services" label="Back to Services" />

      {/* Hero */}
      <section className="max-w-2xl mx-auto pt-10">
        <h1 className="text-5xl font-semibold mb-4 font-serif">Bring Balance Online</h1>
        <p className="text-gray-600 text-lg">
          Your studio is calming, clear and welcoming - your website should be too. Built for mobile, designed to reflect your space and made to grow your client base. View our example website below.
        </p>
      </section>

      {/* Feature Blocks */}
      {features.map((feature, i) => {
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
          <section key={i} className="-mx-6 sm:mx-auto px-0">
            <div
              className={`
                ${feature.bg} rounded-none sm:rounded-2xl overflow-hidden shadow-xl 
                max-w-screen-lg mx-auto 
                flex flex-col md:flex-row ${i % 2 === 1 ? 'md:flex-row-reverse' : ''}
              `}
            >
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
              <div className={`p-4 md:p-8 flex flex-col justify-center ${textWidth}`}>
                <h3 className="text-2xl md:text-3xl font-semibold mb-3 font-serif">{feature.title}</h3>
                <p className="text-base md:text-lg text-gray-700 leading-relaxed">{feature.text}</p>
              </div>
            </div>
          </section>
        );
      })}

      {/* Embedded Example */}
      <div className="-mx-6 w-screen sm:mx-auto sm:max-w-6xl sm:border sm:border-gray-300 rounded-2xl overflow-hidden shadow-lg">
        <YogaStudioPage />
      </div>

      {/* Dark Gradient Section */}
      <div className="bg-gradient-to-t from-[#0f0f11] via-[#151515] to-[#1f1f1f] text-white space-y-20 pt-20 pb-4 -mx-6 px-6 rounded-t-3xl mt-20">
        <Pricing />
        <ContactForm />
        <FAQ />
        <Footer />
      </div>
    </div>
  );
}
