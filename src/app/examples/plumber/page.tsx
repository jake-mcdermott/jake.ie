// app/examples/plumber/page.tsx
'use client';

import Link from 'next/link';
import Image from 'next/image';
import {
  FaArrowLeft,
  FaEnvelope,
  FaPhoneAlt,
  FaInstagram,
  FaFacebook,
  FaWhatsapp,
  FaCheckCircle
} from 'react-icons/fa';
import { useState } from 'react';

export default function PlumberExamplePage() {
  const [loaded, setLoaded] = useState(false);

  const links = [
    {
      label: 'Call Now',
      href: 'tel:0851234567',
      icon: <FaPhoneAlt className="w-5 h-5 mr-3" />
    },
    {
      label: 'Email Us',
      href: 'mailto:info@dublinplumbing.ie',
      icon: <FaEnvelope className="w-5 h-5 mr-3" />
    },
    {
      label: 'Instagram',
      href: '#',
      icon: <FaInstagram className="w-5 h-5 mr-3" />
    },
    {
      label: 'Facebook',
      href: '#',
      icon: <FaFacebook className="w-5 h-5 mr-3" />
    },
    {
      label: 'WhatsApp',
      href: '#',
      icon: <FaWhatsapp className="w-5 h-5 mr-3" />
    }
  ];

  const sectionTitle = "text-3xl font-bold mb-4";

  return (
    <main className="bg-gray-50 text-gray-900 min-h-screen px-6 py-12">
      <div className="max-w-xl mx-auto w-full mb-8">
        <Link
          href="/services"
          className="inline-flex items-center hover:text-black transition text-sm"
        >
          <FaArrowLeft className="mr-2 w-3 h-3" />
          Back to Services
        </Link>
      </div>

      {/* Profile & Heading */}
      <section className="w-full flex flex-col items-center mb-12">
        <div
        className={`w-[180px] h-[180px] sm:w-[250px] sm:h-[200px] relative rounded-full overflow-hidden border-4 border-sky-700 shadow-lg transition-all duration-500 ease-out ${
            loaded ? 'opacity-100 scale-100' : 'opacity-0 scale-95'
          }`}
        >
          <Image
            src="/examples/plumber.jpg"
            alt="Fictional Plumbing Co."
            fill
            className="object-cover"
            priority
            onLoadingComplete={() => setLoaded(true)}
          />
        </div>
        <h1 className="text-4xl font-bold mt-12 text-gray-900 text-center">Fictional Plumbing Co.</h1>
        <p className="text-black/70 text-lg mt-2 text-center">
          Fast, affordable, and reliable plumbing services across Dublin.<br />
          <span className="text-sm text-black/60">RGII Registered · Fully Insured · 24/7 Emergency Available</span>
        </p>
      </section>

      {/* Linktree Style Buttons */}
      <section className="max-w-md mx-auto mb-18 flex flex-col gap-4">
        {links.map((link, idx) => (
          <Link
            key={idx}
            href={link.href}
            target={link.href.startsWith('http') ? '_blank' : undefined}
            rel={link.href.startsWith('http') ? 'noopener noreferrer' : undefined}
            className={`py-3 px-6 rounded-full font-semibold transition flex items-center justify-start text-white bg-sky-700 hover:bg-sky-600`}
          >
            {link.icon}
            <span>{link.label}</span>
          </Link>
        ))}
      </section>

      <section className="max-w-xl mx-auto mb-12 border-t pt-12">
        <h2 className={sectionTitle}>Our Services</h2>
        <ul className="list-disc list-inside space-y-2 text-black/80">
          <li className="flex items-start gap-2">
          <FaCheckCircle className="text-sky-600 w-5 h-5 flex-shrink-0 mt-1 sm:mt-0" />
            Leak detection & repair
          </li>
          <li className="flex items-start gap-2">
          <FaCheckCircle className="text-sky-600 w-5 h-5 flex-shrink-0 mt-1 sm:mt-0" />
            Emergency call-outs 24/7
          </li>
          <li className="flex items-start gap-2">
          <FaCheckCircle className="text-sky-600 w-5 h-5 flex-shrink-0 mt-1 sm:mt-0" />
            Toilet, sink & shower installation
          </li>
          <li className="flex items-start gap-2">
          <FaCheckCircle className="text-sky-600 w-5 h-5 flex-shrink-0 mt-1 sm:mt-0" />
            Boiler maintenance & servicing
          </li>
          <li className="flex items-start gap-2">
          <FaCheckCircle className="text-sky-600 w-5 h-5 flex-shrink-0 mt-1 sm:mt-0" />
            Commercial & residential work
          </li>
          <li className="flex items-start gap-2">
          <FaCheckCircle className="text-sky-600 w-5 h-5 flex-shrink-0 mt-1 sm:mt-0" />
            Fully RGII registered & insured plumbers
          </li>
          <li className="flex items-start gap-2">
          <FaCheckCircle className="text-sky-600 w-5 h-5 flex-shrink-0 mt-1 sm:mt-0" />
            Transparent pricing: €60 call-out (waived with repair), €80/hr standard rate
          </li>
        </ul>
      </section>

      <section className="max-w-xl mx-auto mb-16">
        <h2 className={sectionTitle}>Where We Serve</h2>
        <p className="text-black/70 mb-4">
          We cover all areas of Dublin city and suburbs - including Clontarf, Rathmines, Tallaght, Lucan, and everything in between.
          <br /><br />
          Need help fast? We're available <strong>24/7 for emergency call-outs</strong>. Just give us a ring anytime.
        </p>
        <div className="aspect-video rounded overflow-hidden shadow">
          <iframe
            className="w-full h-full"
            src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d2381.690123977727!2d-6.260309684185742!3d53.34980537997968!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2zNTPCsDIwJzU5LjMiTiA2wrAxNSczOS40Ilc!5e0!3m2!1sen!2sie!4v1669658543972!5m2!1sen!2sie"
            allowFullScreen
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          ></iframe>
        </div>
      </section>

      <section className="max-w-xl mx-auto mb-12">
        <h2 className={sectionTitle}>What Our Customers Say</h2>
        <p className="text-black/70 mb-4">
          We’re proud to be one of Dublin’s top-rated plumbing companies with dozens of 5-star reviews on Google.
          <br />
          <Link
            href="https://g.co/kgs/aBweRws"
            target="_blank"
            rel="noopener noreferrer"
            className="text-sky-700 underline hover:text-blue-500"
          >
            Check out our Google reviews →
          </Link>
        </p>
        <div className="space-y-4 text-black/80 text-gray-600 leading-relaxed">
          <blockquote className="border-l-4 border-sky-700 pl-4 italic">
            “Quick to respond, friendly service and great value. Highly recommend!”
            <footer className="mt-1 text-sm text-black/60">Sarah, Clontarf</footer>
          </blockquote>
          <blockquote className="border-l-4 border-sky-700 pl-4 italic">
            “Fixed our boiler same day. Life saver!”
            <footer className="mt-1 text-sm text-black/60">James, Tallaght</footer>
          </blockquote>
        </div>
      </section>

      {/* Contact Form */}
      <section className="max-w-xl mx-auto mb-16">
        <h2 className={sectionTitle}>Send a Message</h2>
        <form action="https://formspree.io/f/your-form-id" method="POST" className="space-y-4">
          <input type="text" name="name" required placeholder="Your name" className="w-full px-4 py-3 rounded border" />
          <input type="email" name="email" required placeholder="Your email" className="w-full px-4 py-3 rounded border" />
          <textarea name="message" required rows={5} placeholder="Your message" className="w-full px-4 py-3 rounded border"></textarea>
          <button type="submit" className="w-full bg-sky-700 hover:bg-blue-700 text-white py-3 rounded font-semibold">
            Send
          </button>
        </form>
      </section>

      <footer className="text-center text-black/40 text-sm mt-16">
        <p>&copy; {new Date().getFullYear()} Dublin Plumbing Co.</p>
      </footer>
    </main>
  );
}
