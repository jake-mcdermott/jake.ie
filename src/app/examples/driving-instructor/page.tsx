// app/examples/driving-instructor/page.tsx
import DrivingInstructorPage from './DrivingInstructor';
import BackLink from '../../components/common/BackLink';
import Pricing from "@/app/components/services/Pricing";
import ContactForm from "@/app/components/services/ContactForm";
import Footer from "@/app/components/common/Footer";
import FAQ from "@/app/components/services/FAQ";
import Image from 'next/image';

import driving1 from "../../../../public/examples/driving-1.jpg";
import driving2 from "../../../../public/examples/driving-2.jpg";
import driving3 from "../../../../public/examples/driving-3.jpg";

export const metadata = {
  title: "Professional Website for Driving Instructors – Built by Jake.ie",
  description: "Clean, fast, and mobile-friendly websites designed to help driving instructors get more students. See what a one-page site from Jake.ie can do for your business.",
};

const features = [
  {
    title: "Make a Confident First Impression",
    text: "Your students want to feel safe and supported. A clean, modern website shows you're serious and makes booking lessons feel easy and professional.",
    image: driving2,
    bg: "bg-blue-100",
    layout: "splitEven",
  },
  {
    title: "Your Whole Business on One Page",
    text: "Most people check your site from their phone. Our one-page layout keeps everything in one scroll: pricing, services, reviews and booking. No extra clicks.",
    image: driving3,
    bg: "bg-[#e4d8cd]",
    layout: "splitEven",
  },
  {
    title: "Get More Lessons Booked",
    text: "Optimised for Google search and mobile, your site loads fast and turns visitors into clients with WhatsApp, call, and booking links ready to go.",
    image: driving1,
    bg: "bg-blue-100",
    layout: "splitEven",
  },
];

export default function Page() {
  return (
    <div className="bg-[#0f0f11] text-white min-h-screen px-6 pt-12 space-y-10 sm:space-y-20">

      <BackLink href="/services" label="Back to Services" />

      {/* Hero */}
      <section className="max-w-2xl mx-auto pt-10">
        <h1 className="text-5xl font-semibold mb-4">Drive more business with a professional website</h1>
        <p className="text-gray-400 text-lg">
          Your lessons are top quality, your site should be too. We build fast, mobile-friendly websites that help people find you, trust you and book in. View our example website below.
        </p>
      </section>

      {/* Feature Blocks */}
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
        <DrivingInstructorPage />
      </div>

      <Pricing />
      <ContactForm />
      <FAQ />
      <Footer />
    </div>
  );
}
