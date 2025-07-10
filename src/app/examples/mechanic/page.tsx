'use client';

import Link from 'next/link';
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

  const sectionTitle = 'text-3xl font-bold mb-4';

  return (
    <main className="bg-gray-50 text-gray-900 min-h-screen px-6 py-12">
      <div className="max-w-xl mx-auto w-full mb-8">
        <Link href="/services" className="inline-flex items-center hover:text-black transition text-sm">
          <FaArrowLeft className="mr-2 w-3 h-3" />
          Back to Services
        </Link>
      </div>

      <section className="w-full flex flex-col items-center mb-12">
        <div
          className={`w-[180px] h-[180px] sm:w-[250px] sm:h-[200px] relative rounded-full overflow-hidden border-4 border-gray-700 shadow-lg transition-all duration-500 ease-out ${loaded ? 'opacity-100 scale-100' : 'opacity-0 scale-95'}`}
        >
          <Image
            src="/examples/mechanic.jpg"
            alt="Dublin Auto Services"
            fill
            className="object-cover"
            priority
            onLoadingComplete={() => setLoaded(true)}
          />
        </div>
        <h1 className="text-4xl font-bold mt-12 text-gray-900 text-center">Dublin Auto Services</h1>
        <p className="text-black/70 text-lg mt-2 text-center">
          Honest repairs. Fair prices. Quality you can trust.<br />
          <span className="text-sm text-black/60">Certified Mechanics · SIMI Registered · Same-Day Service</span>
        </p>
      </section>

      <section className="max-w-md mx-auto mb-18 flex flex-col gap-4">
        {links.map((link, idx) => (
          <Link
            key={idx}
            href={link.href}
            target={link.href.startsWith('http') ? '_blank' : undefined}
            rel={link.href.startsWith('http') ? 'noopener noreferrer' : undefined}
            className="py-3 px-6 rounded-full font-semibold transition flex items-center justify-start text-white bg-gray-800 hover:bg-gray-700"
          >
            {link.icon}
            <span>{link.label}</span>
          </Link>
        ))}
      </section>

      <section className="max-w-xl mx-auto mb-12 border-t pt-12">
        <h2 className={sectionTitle}>Our Services</h2>
        <ul className="list-disc list-inside space-y-2 text-black/80">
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
              <FaCheckCircle className="text-gray-800 w-5 h-5 flex-shrink-0 mt-1 sm:mt-0" />
              {text}
            </li>
          ))}
        </ul>
      </section>

        <section className="max-w-xl mx-auto mb-12 border-t pt-12">
        <h2 className={sectionTitle}>Visit Our Garage</h2>
        <p className="text-black/70 mb-4">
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
            className="py-3 px-6 rounded-full font-semibold transition flex items-center justify-start text-white bg-gray-800 hover:bg-gray-700"
        >
            <FaMapMarkerAlt className="w-5 h-5 mr-3" />
            Get Directions
        </Link>
        </section>

      <section className="max-w-xl mx-auto mb-12">
        <h2 className={sectionTitle}>Customer Reviews</h2>
        <p className="text-black/70 mb-4">
          Top-rated mechanic in Dublin. Read our reviews on Google.
          <br />
          <Link href="https://g.co/kgs/aBweRws" target="_blank" rel="noopener noreferrer" className="text-gray-800 underline hover:text-black">
            View Google Reviews →
          </Link>
        </p>
        <div className="space-y-4 text-black/80 leading-relaxed">
          <blockquote className="border-l-4 border-gray-700 pl-4 italic">
            “Sorted my clutch and had me back on the road in a day. Legends!”
            <footer className="mt-1 text-sm text-black/60">Mark, Rathmines</footer>
          </blockquote>
          <blockquote className="border-l-4 border-gray-700 pl-4 italic">
            “The only garage I trust with my car. Great value and great lads.”
            <footer className="mt-1 text-sm text-black/60">Jenny, Clondalkin</footer>
          </blockquote>
        </div>
      </section>

      <section className="max-w-xl mx-auto mb-12 border-t pt-12">
        <h2 className={sectionTitle}>Book Your Appointment</h2>
        <form action="https://formspree.io/f/your-form-id" method="POST" className="space-y-4">
          <input type="text" name="name" required placeholder="Your name" className="w-full px-4 py-3 rounded border" />
          <input type="email" name="email" required placeholder="Your email" className="w-full px-4 py-3 rounded border" />
          <textarea name="message" required rows={5} placeholder="Brief description of the issue or service needed" className="w-full px-4 py-3 rounded border"></textarea>
          <button type="submit" className="w-full bg-gray-800 hover:bg-gray-700 text-white py-3 rounded font-semibold">
            Send
          </button>
        </form>
      </section>

      <footer className="text-center text-black/40 text-sm mt-16">
        <p>&copy; {new Date().getFullYear()} Dublin Auto Services</p>
      </footer>
    </main>
  );
}