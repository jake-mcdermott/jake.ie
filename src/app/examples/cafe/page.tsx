'use client';

import Link from 'next/link';
import Image from 'next/image';
import { FaArrowLeft, FaEnvelope, FaPhoneAlt, FaInstagram, FaMapMarkerAlt, FaCoffee } from 'react-icons/fa';
import { useState } from 'react';
import Script from 'next/script';

export default function CafePage() {
  const [loaded, setLoaded] = useState(false);

  const links = [
    {
      label: 'Call us to book a table',
      href: 'tel:0857654321',
      icon: <FaPhoneAlt className="w-5 h-5 mr-3" />
    },
    {
      label: 'Email us for catering or queries',
      href: 'mailto:hello@cosycup.ie',
      icon: <FaEnvelope className="w-5 h-5 mr-3" />
    },
    {
      label: 'Follow us on Instagram',
      href: 'https://instagram.com/cosycupcafe',
      icon: <FaInstagram className="w-5 h-5 mr-3" />
    },
    {
      label: 'View Our Menu & Prices',
      href: '/examples/cosy-cup-menu.pdf',
      icon: <FaCoffee className="w-5 h-5 mr-3" />
    }
  ];

  const sectionTitle = 'text-4xl font-bold mb-6 text-yellow-900 text-center';

  return (
    <main className="bg-orange-50 text-yellow-900 min-h-screen px-6 py-12 font-cartoon">
      <div className="max-w-xl mx-auto w-full mb-8">
        <Link href="/services" className="inline-flex items-center hover:text-yellow-700 transition text-sm">
          <FaArrowLeft className="mr-2 w-3 h-3" />
          Back to Services
        </Link>
      </div>

      <section className="w-full flex flex-col items-center mb-8">
        <div
          className={`w-[180px] h-[180px] sm:w-[250px] sm:h-[200px] relative rounded-full overflow-hidden border-4 border-yellow-400 shadow-[4px_4px_0_0_#000] transition-all duration-500 ease-out ${loaded ? 'opacity-100 scale-100' : 'opacity-0 scale-95'}`}
        >
          <Image
            src="/examples/cafe.jpg"
            alt="Cosy Cup Cafe"
            fill
            className="object-cover"
            priority
            onLoadingComplete={() => setLoaded(true)}
          />
        </div>
        <h1 className="text-6xl font-bold mt-12 text-center text-white italic bg-yellow-600 px-4 py-2 rounded-lg border-4 border-black shadow-[4px_4px_0_0_#000]">
          Cosy Cup Cafe
        </h1>
        <p className="text-yellow-800 text-lg mt-4 text-center font-semibold italic">
          A funky café in Dublin 2. Specialty brews, rainbow croissants, and comic-book vibes.
        </p>
      </section>

      <section className="max-w-md mx-auto mb-16 flex flex-col gap-4">
        {links.map((link, idx) => (
          <Link
            key={idx}
            href={link.href}
            target={link.href.endsWith('.pdf') || link.href.startsWith('http') ? '_blank' : undefined}
            rel={(link.href.endsWith('.pdf') || link.href.startsWith('http')) ? 'noopener noreferrer' : undefined}
            className="py-3 px-6 rounded-full font-bold transition flex items-center justify-start text-white bg-yellow-600 hover:bg-yellow-500 border-2 border-black shadow-[2px_2px_0_0_#000]"
          >
            {link.icon}
            <span>{link.label}</span>
          </Link>
        ))}
      </section>

      <>
      <section className="w-full mb-16 pt-16">
          <div className="max-w-xl mx-auto border-t-4 border-yellow-400 pt-12 px-4">
            <h2 className={sectionTitle}>Follow us on Instagram</h2>
            <div className="elfsight-app-7f42161d-da72-49db-80de-36d1d99b40ee" data-elfsight-app-lazy></div>
          </div>
        </section>

        <Script
          src="https://static.elfsight.com/platform/platform.js"
          strategy="lazyOnload"
          async
        />
      </>

      <section className="max-w-xl mx-auto mb-16 border-t-4 border-yellow-400 pt-12">
        <h2 className={sectionTitle}>Visit Us</h2>
        <p className="text-yellow-700 mb-4 font-medium">
          Just off South William Street, Dublin 2. Come for the coffee, stay for the cool.
        </p>
        <div className="aspect-video rounded overflow-hidden shadow-[4px_4px_0_0_#000] mb-4 border-4 border-yellow-400">
          <iframe
            className="w-full h-full"
            src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d2381.5120226195654!2d-6.265886284186003!3d53.33949297997974!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x48670e9f73483d2d%3A0x85a4b4cba76784d3!2sSouth%20William%20Street%2C%20Dublin%202!5e0!3m2!1sen!2sie!4v1720200000000!5m2!1sen!2sie"
            allowFullScreen
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            title="Cafe Location Map"
          ></iframe>
        </div>
        <Link
          href="https://www.google.com/maps/dir/?api=1&destination=53.339493,-6.265886"
          target="_blank"
          rel="noopener noreferrer"
          className="py-3 px-6 rounded-full font-bold transition flex items-center justify-start text-white bg-yellow-600 hover:bg-yellow-500 border-2 border-black shadow-[2px_2px_0_0_#000]"
        >
          <FaMapMarkerAlt className="w-5 h-5 mr-3" />
          Get Directions
        </Link>
      </section>

      <section className="max-w-xl mx-auto mb-16 border-t-4 border-yellow-400 pt-12">
        <h2 className={sectionTitle}>What people say</h2>
        <div className="space-y-6">
          <div className="bg-yellow-100 border-2 border-black rounded-lg p-4 shadow-[3px_3px_0_0_#000]">
            <p className="text-yellow-800 italic font-semibold">
              “The best oat flat white in Dublin. Cosy Cup is my new happy place.”
            </p>
            <p className="mt-2 text-sm text-yellow-700 font-bold text-right">- Mary, Ranelagh</p>
          </div>
          <div className="bg-yellow-100 border-2 border-black rounded-lg p-4 shadow-[3px_3px_0_0_#000]">
            <p className="text-yellow-800 italic font-semibold">
              “Cute decor, friendly staff and brunch that slaps. 10/10.”
            </p>
            <p className="mt-2 text-sm text-yellow-700 font-bold text-right">- Samantha, Smithfield</p>
          </div>
        </div>
        <p className="mt-6 text-sm text-yellow-700">
          More reviews on{' '}
          <Link
            href="https://www.google.com/search?q=cosy+cup+cafe+dublin+reviews"
            target="_blank"
            rel="noopener noreferrer"
            className="underline hover:text-yellow-900"
          >
            Google Reviews →
          </Link>
        </p>
      </section>

      <footer className="text-center text-yellow-600 text-sm mt-16">
        <p className="drop-shadow-[1px_1px_0_#fff]">&copy; {new Date().getFullYear()} Cosy Cup Cafe. Made by Jake.ie</p>
      </footer>
    </main>
  );
}