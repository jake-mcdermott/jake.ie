'use client';

import Link from 'next/link';
import Image from 'next/image';
import {
  FaArrowLeft,
  FaEnvelope,
  FaPhoneAlt,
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
  
    const sectionTitle =
      'text-2xl font-bold text-sky-800 mb-4 border-b border-sky-200 pb-1 tracking-wide';
  
    return (
      <main className="bg-gradient-to-b from-white to-sky-50 text-gray-900 min-h-screen px-6 pt-25 font-sans">  
        <section className="w-full flex flex-col items-center mb-12">
          <div
            className={`w-[180px] h-[180px] sm:w-[240px] sm:h-[200px] relative rounded-full overflow-hidden border-4 border-sky-600 shadow-lg transition-all duration-500 ease-out ${
              loaded ? 'opacity-100 scale-100' : 'opacity-0 scale-95'
            }`}
          >
            <Image
              src="/examples/plumber.jpg"
              alt="FlowPro Plumbing"
              fill
              className="object-cover"
              priority
              onLoadingComplete={() => setLoaded(true)}
            />
          </div>
          <h1 className="text-5xl font-plumber font-semibold uppercase mt-10 text-sky-800 text-center tracking-tight">
            FlowPro Plumbing
          </h1>
          <p className="text-sky-700 text-lg mt-3 text-center max-w-md">
            Fast, affordable, and reliable plumbing services across Dublin.
            <br />
            <span className="text-sm text-sky-600 font-medium">
              RGII Registered · Fully Insured · 24/7 Emergency Available
            </span>
          </p>
        </section>
  
        <section className="max-w-md mx-auto flex flex-col gap-4 mb-16">
          {links.map((link, idx) => (
            <Link
              key={idx}
              href={link.href}
              target={link.href.startsWith('http') ? '_blank' : undefined}
              rel={link.href.startsWith('http') ? 'noopener noreferrer' : undefined}
              className="py-3 px-6 rounded-full font-semibold transition flex items-center justify-start text-white bg-sky-600 hover:bg-sky-500 shadow-md"
            >
              {link.icon}
              <span>{link.label}</span>
            </Link>
          ))}
        </section>
  
        <section className="max-w-xl mx-auto mb-16">
          <h2 className={sectionTitle}>About Us</h2>
          <p className="text-sky-800 leading-relaxed">
            With 15+ years of experience, we've helped thousands across Dublin with everything from emergency repairs to full bathroom refits.
            <br /><br />
            Locally owned and operated, we pride ourselves on honest advice, expert service, and fair pricing.
          </p>
        </section>
  
        <section className="max-w-xl mx-auto mb-16">
          <h2 className={sectionTitle}>Fully Certified & Insured</h2>
          <ul className="list-disc list-inside text-sky-800 space-y-2">
            <li>RGII Registered Gas Installers</li>
            <li>Fully Insured – Public & Professional Liability</li>
            <li>Health & Safety Compliant</li>
            <li>VAT Registered</li>
          </ul>
        </section>
  
        <section className="max-w-xl mx-auto mb-16">
          <h2 className={sectionTitle}>Our Services</h2>
          <ul className="space-y-3">
            {[
              'Leak detection & repair',
              'Emergency call-outs 24/7',
              'Toilet, sink & shower installation',
              'Boiler maintenance & servicing',
              'Commercial & residential plumbing',
              'Transparent pricing: €60 call-out (waived with repair), €80/hr rate'
            ].map((item, idx) => (
              <li key={idx} className="flex items-start gap-3 text-sky-900">
                <FaCheckCircle className="text-sky-600 w-5 h-5 mt-1 shrink-0" />
                {item}
              </li>
            ))}
          </ul>
        </section>
  
        <section className="max-w-xl mx-auto mb-16">
          <h2 className={sectionTitle}>Where We Serve</h2>
          <p className="text-sky-800 mb-4">
            Covering all areas of Dublin city & county – Clontarf, Rathmines, Tallaght, Lucan & more.
            <br /><br />
            Need urgent help? We’re available <strong>24/7</strong> for emergency call-outs.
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
  
        <section className="max-w-xl mx-auto mb-16">
          <h2 className={sectionTitle}>What Our Customers Say</h2>
          <div className="text-sky-900 space-y-6">
            <blockquote className="border-l-4 border-sky-600 pl-4 italic">
              “Quick to respond, friendly service and great value. Highly recommend!”
              <footer className="mt-2 text-sm text-sky-600">— Sarah, Clontarf</footer>
            </blockquote>
            <blockquote className="border-l-4 border-sky-600 pl-4 italic">
              “Fixed our boiler same day. Life saver!”
              <footer className="mt-2 text-sm text-sky-600">— James, Tallaght</footer>
            </blockquote>
            <p className="text-sm text-sky-700">
              <Link
                href="https://g.co/kgs/aBweRws"
                target="_blank"
                rel="noopener noreferrer"
                className="underline hover:text-sky-900"
              >
                View more reviews on Google →
              </Link>
            </p>
          </div>
        </section>
  
        <section className="max-w-xl mx-auto mb-20">
          <h2 className={sectionTitle}>Get in Touch</h2>
          <p className="text-sky-800 mb-6">
            Got a question or want to book in? Reach out below - we're quick to reply.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 mb-4">
            <Link
              href="https://wa.me/353851234567"
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 py-3 px-5 bg-green-600 hover:bg-green-500 text-white font-bold uppercase tracking-wider border border-green-700 shadow-sm transition flex items-center justify-center rounded-full"
            >
              <FaWhatsapp className="w-5 h-5 mr-3" />
              WhatsApp
            </Link>
            <Link
              href="mailto:info@yourbusiness.ie"
              className="flex-1 py-3 px-5 bg-sky-600 hover:bg-sky-500 text-white font-bold uppercase tracking-wider border border-sky-700 shadow-sm transition flex items-center justify-center rounded-full"
            >
              <FaEnvelope className="w-5 h-5 mr-3" />
              Email
            </Link>
          </div>
          <Link
            href="tel:0851234567"
            className="block text-center py-3 px-5 bg-sky-100 hover:bg-sky-200 text-sky-800 font-bold uppercase tracking-wider border border-sky-300 shadow-sm transition rounded-full"
          >
            <FaPhoneAlt className="w-5 h-5 inline-block mr-2" />
            Call Now
          </Link>
        </section>
        
        <footer className="text-center text-sky-500 text-xs mt-12 pt-6 pb-4">
          <p>&copy; {new Date().getFullYear()} FlowPro Plumbing. Made by Jake.ie</p>
        </footer>
      </main>
    );
  }
  