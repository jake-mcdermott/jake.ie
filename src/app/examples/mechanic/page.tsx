'use client';

import Link from 'next/link';
import Script from 'next/script';
import Image from 'next/image';
import {
  FaArrowLeft,
  FaEnvelope,
  FaPhoneAlt,
  FaFacebook,
  FaWhatsapp,
  FaCheckCircle,
  FaMapMarkerAlt
} from 'react-icons/fa';
import { useState } from 'react';

export default function MechanicPage() {
  const [loaded, setLoaded] = useState(false);

  const links = [
    {
      label: 'Call now and get a quote',
      href: 'tel:0851234567',
      icon: <FaPhoneAlt className="w-5 h-5 mr-3" />
    },
    {
      label: 'Email us and request a call back',
      href: 'mailto:info@dublinautos.ie',
      icon: <FaEnvelope className="w-5 h-5 mr-3" />
    },
    {
      label: 'See our work on Facebook',
      href: '#',
      icon: <FaFacebook className="w-5 h-5 mr-3" />
    },
    {
      label: 'Send us a message on WhatsApp',
      href: '#',
      icon: <FaWhatsapp className="w-5 h-5 mr-3" />
    }
  ];

  const sectionTitle =
    'text-2xl tracking-wide uppercase text-yellow-400 font-bold mb-4 border-b border-yellow-700 pb-1';

  return (
    <main className="bg-zinc-950 text-zinc-100 min-h-screen px-6 pt-12 font-mono">
      <div className="max-w-xl mx-auto w-full mb-8">
        <Link
          href="/services"
          className="inline-flex items-center text-yellow-400 hover:text-yellow-300 transition text-sm"
        >
          <FaArrowLeft className="mr-2 w-3 h-3" />
          Back to Services
        </Link>
      </div>

      <section className="w-full flex flex-col items-center mb-12">
        <div
          className={`w-[180px] h-[180px] sm:w-[250px] sm:h-[200px] relative overflow-hidden border-4 border-yellow-600 shadow-xl transition-all duration-500 ease-out ${
            loaded ? 'opacity-100 scale-100' : 'opacity-0 scale-95'
          }`}
        >
          <Image
            src="/examples/mechanic.jpg"
            alt="Torque Garage"
            fill
            className="object-cover filter grayscale contrast-125"
            priority
            onLoadingComplete={() => setLoaded(true)}
          />
        </div>
        <h1 className="text-4xl font-bold mt-12 text-zinc-100 text-center">
          Torque Garage
        </h1>
        <p className="text-zinc-400 text-lg mt-2 text-center">
          Honest repairs. Fair prices. Quality you can trust.
          <br />
          <span className="text-sm text-zinc-500">
            Certified Mechanics · SIMI Registered · Same-Day Service
          </span>
        </p>
      </section>

      <section className="max-w-md mx-auto mb-16 flex flex-col gap-4">
        {links.map((link, idx) => (
          <Link
            key={idx}
            href={link.href}
            target={link.href.startsWith('http') ? '_blank' : undefined}
            rel={link.href.startsWith('http') ? 'noopener noreferrer' : undefined}
            className="py-3 px-5 bg-yellow-600 hover:bg-yellow-500 text-black font-bold uppercase tracking-wider border border-yellow-700 shadow-sm transition flex items-center"
          >
            {link.icon}
            <span>{link.label}</span>
          </Link>
        ))}
      </section>

      <section className="max-w-xl mx-auto mb-16 border-t border-zinc-800 pt-12">
        <h2 className={sectionTitle}>Our Services</h2>
        <ul className="list-disc list-inside space-y-2 text-zinc-300">
          {[
            'Full Vehicle Servicing',
            'NCT Pre-Checks & Repairs',
            'Diagnostics & Engine Light Scans',
            'Brake, Suspension & Exhaust Repairs',
            'Timing Belt & Clutch Replacement',
            'Air Conditioning Recharge',
            'Tyre Replacement & Balancing',
            'Oil Change & Filters',
            'Emergency Callouts Available'
          ].map((text, i) => (
            <li key={i} className="flex items-start gap-2">
              <FaCheckCircle className="text-yellow-500 w-5 h-5 mt-1 flex-shrink-0" />
              {text}
            </li>
          ))}
        </ul>
      </section>

      <section className="max-w-xl mx-auto mb-16 border-t border-zinc-800 pt-12">
        <h2 className={sectionTitle}>Visit Our Garage</h2>
        <p className="text-zinc-400 mb-4">
          We're located just off Cork Street in Dublin 8 — easily accessible by car or public transport.
        </p>
        <div className="aspect-video rounded overflow-hidden shadow mb-4">
          <iframe
            className="w-full h-full"
            src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d2381.5771460583083!2d-6.278470323224508!3d53.35123977644427!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x48670e935cf4fb45%3A0x94b2ab4d772c98a4!2s123%20Mechanic%20Street%2C%20Dublin%208!5e0!3m2!1sen!2sie!4v1720176000000!5m2!1sen!2sie"
            allowFullScreen
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            title="Garage Location Map"
          ></iframe>
        </div>
        <Link
          href="https://www.google.com/maps/dir/?api=1&destination=53.35124,-6.27847"
          target="_blank"
          rel="noopener noreferrer"
          className="py-3 px-5 bg-yellow-600 hover:bg-yellow-500 text-black font-bold uppercase tracking-wider border border-yellow-700 shadow-sm transition inline-flex items-center"
        >
          <FaMapMarkerAlt className="w-5 h-5 mr-3" />
          Get Directions
        </Link>
      </section>

      <section className="max-w-xl mx-auto mb-16 border-t border-zinc-800 pt-12">
        <h2 className={sectionTitle}>See our Google Reviews</h2>
        <p className="text-zinc-400 mb-4">
          Real feedback from real customers — powered by Google Reviews.
        </p>
        <div
          className="elfsight-app-71503bf7-6458-4d78-8e4d-e20c25f82c28"
          data-elfsight-app-lazy
        ></div>
      </section>

      <Script
        src="https://static.elfsight.com/platform/platform.js"
        strategy="lazyOnload"
        async
      />

      <section className="max-w-xl mx-auto mb-12 border-t border-zinc-800 pt-12">
        <h2 className={sectionTitle}>Book Your Appointment</h2>
        <p className="text-zinc-400 mb-6">
          Ready to get your car sorted? Reach out now — we’ll get back to you fast.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 mb-4">
          <Link
            href="https://wa.me/353851234567"
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 py-3 px-5 bg-green-600 hover:bg-green-500 text-white font-bold uppercase tracking-wider border border-green-700 shadow-sm transition flex items-center justify-center"
          >
            <FaWhatsapp className="w-5 h-5 mr-3" />
            WhatsApp
          </Link>
          <Link
            href="mailto:info@dublinautos.ie"
            className="flex-1 py-3 px-5 bg-yellow-600 hover:bg-yellow-500 text-black font-bold uppercase tracking-wider border border-yellow-700 shadow-sm transition flex items-center justify-center"
          >
            <FaEnvelope className="w-5 h-5 mr-3" />
            Email
          </Link>
        </div>
        <Link
          href="tel:0851234567"
          className="block text-center py-3 px-5 bg-zinc-800 hover:bg-zinc-700 text-yellow-400 font-bold uppercase tracking-wider border border-zinc-700 shadow-sm transition"
        >
          <FaPhoneAlt className="w-5 h-5 inline-block mr-2" />
          Call Now
        </Link>
      </section>

      <footer className="text-center text-zinc-600 text-xs mt-16 tracking-widest uppercase pt-6 pb-4">
        <p>&copy; {new Date().getFullYear()} Torque Garage. Made by Jake.ie</p>
      </footer>
    </main>
  );
}
