import PlumberPage from './Plumber';
import BackLink from '../../components/common/BackLink';
import Pricing from '@/app/components/services/Pricing';
import ContactForm from '@/app/components/services/ContactForm';
import FAQ from '@/app/components/services/FAQ';
import Footer from '@/app/components/common/Footer';
import Image from 'next/image';

import plumber1 from "../../../../public/examples/plumber-1.jpg";
import plumber2 from "../../../../public/examples/plumber-2.jpg";
import plumber3 from "../../../../public/examples/plumber-3.jpg";

const features = [
  {
    title: "Present a Reliable, Professional Image",
    text: "A well-designed website builds trust. It shows potential customers that you're established, dependable and easy to reach when they need you most.",
    image: plumber1,
    bg: "bg-[#1f2937]", // slate
    layout: "splitEven",
  },
  {
    title: "Optimized for Mobile",
    text: "Most customers will visit your website on their phone. Our layout ensures everything they need, from services, reviews, contact details and location - is accessible in a single scroll.",
    image: plumber2,
    bg: "bg-[#374151]", // darker slate
    layout: "splitEven",
  },
  {
    title: "Designed to Drive Inquiries",
    text: "The site is built to convert visitors into customers, with direct call, WhatsApp and quote enquiry options placed clearly throughout the page.",
    image: plumber3,
    bg: "bg-[#111827]", // very dark slate
    layout: "splitEven",
  },
];

export const metadata = {
  title: "Plumber Website Example - Built by Jake.ie",
  description:
    "A clean, mobile-optimized one-page website designed for plumbers. Showcase your services, reviews and contact details in a layout made to get calls. Created by Jake.ie.",
};

export default function Page() {
  return (
    <div className="bg-[#0f0f11] text-white min-h-screen px-6 pt-12 space-y-10 sm:space-y-20">
      <BackLink href="/services" label="Back to Services" />

      {/* Hero */}
      <section className="max-w-2xl mx-auto pt-10">
        <h1 className="text-5xl font-semibold mb-4">Professional Website for your Plumbing Business</h1>
        <p className="text-gray-400 text-lg">
          Showcase your services clearly, build trust with potential customers and make it easy for people to get in touch. Built for mobile and focused on results. View our example website below. 
        </p>
      </section>

      {/* Feature Sections */}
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

              <div className={`p-4 md:p-8 flex flex-col justify-center ${textWidth}`}>
                <h3 className="text-2xl md:text-3xl font-semibold mb-3">{feature.title}</h3>
                <p className="text-base md:text-lg text-gray-300 leading-relaxed">{feature.text}</p>
              </div>
            </div>
          </section>
        );
      })}

      {/* Embedded Example */}
      <div className="-mx-6 w-screen sm:mx-auto sm:max-w-6xl sm:border sm:border-gray-700 rounded-2xl overflow-hidden shadow-lg">
        <PlumberPage />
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
