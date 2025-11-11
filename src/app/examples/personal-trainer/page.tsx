import PersonalTrainerPage from "./PersonalTrainer";
import BackLink from '../../components/common/BackLink';
import Pricing from "@/app/components/services/Pricing";
import ContactForm from "@/app/components/services/ContactForm";
import Footer from "@/app/components/common/Footer";
import FAQ from "@/app/components/services/FAQ";
import Image from 'next/image';

import pt1 from "../../../../public/examples/pt-1.jpg";
import pt2 from "../../../../public/examples/pt-2.jpg";
import pt3 from "../../../../public/examples/pt-3.jpg";

const features = [
  {
    title: "Make a Strong First Impression",
    text: "People want a trainer they can trust, and your website is often the first impression. A bold, professional site builds confidence and shows you mean business.",
    image: pt1,
    bg: "bg-zinc-900",
    layout: "splitEven",
  },
  {
    title: "Everything Clients Need in One Place",
    text: "From training options and pricing to testimonials and booking links, a single-page layout puts everything at your clients' fingertips - no confusion, no distractions.",
    image: pt2,
    bg: "bg-neutral-800",
    layout: "splitEven",
  },
  {
    title: "Convert Interest into Clients",
    text: "Your site isn't just for show - it's built to get you more sign-ups. With WhatsApp, call, and enquiry buttons front and center, every visit is a potential new client.",
    image: pt3,
    bg: "bg-zinc-900",
    layout: "splitEven",
  },
];

export const metadata = {
  title: "Personal Trainer Website Example - Built by Jake.ie",
  description: "A clean, modern one-page site made for personal trainers. Highlight your services, show results and get more clients — fast and mobile-ready. Built by Jake.ie.",
};

export default function Page() {
  return (
    <div className="bg-[#0f0f11] text-white min-h-screen px-6 pt-12 space-y-10 sm:space-y-20">

      <BackLink href="/services" label="Back to Services" />

      {/* Hero */}
      <section className="max-w-2xl mx-auto pt-10">
        <h1 className="text-5xl font-semibold mb-4">Build a website that works as hard as you do</h1>
        <p className="text-gray-400 text-lg">
          Whether you're running 1:1 sessions or online coaching, your website should make it easy to learn about your services and even easier to book in. View our example website below.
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
                    <h3 className="text-2xl md:text-3xl font-semibold text-neutral-100 mb-3">
                      {feature.title}
                    </h3>
                    <p className="text-base md:text-lg text-gray-300 leading-relaxed">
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
      <div className="-mx-6 w-screen sm:mx-auto sm:max-w-6xl rounded-2xl overflow-hidden shadow-lg">
        <PersonalTrainerPage />
      </div>

      <Pricing />
      <ContactForm />
      <FAQ />
      <Footer />
    </div>
  );
}
