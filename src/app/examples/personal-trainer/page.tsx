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

export default function PersonalTrainerPage() {
  const [loaded, setLoaded] = useState(false);

  const links = [
    {
      label: 'Call Now',
      href: 'tel:0859876543',
      icon: <FaPhoneAlt className="w-5 h-5 mr-3" />
    },
    {
      label: 'Email Me',
      href: 'mailto:coach@fittrainer.ie',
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

  const sectionTitle = "text-3xl font-bold mb-4 text-white";

  return (
    <main className="bg-black text-white min-h-screen">
      <section className="relative w-full">
        {/* Back Link */}
        <div className="absolute top-4 left-4 sm:static sm:max-w-xl sm:mx-auto sm:w-full sm:px-6 sm:pt-6 z-10">
          <Link
            href="/services"
            className="inline-flex items-center text-white/60 hover:text-white transition text-sm"
          >
            <FaArrowLeft className="mr-2 w-3 h-3" />
            Back to Services
          </Link>
        </div>

        {/* Mobile full-width image, Desktop circular */}
        <div className={`relative w-full aspect-square sm:aspect-auto sm:w-[320px] sm:h-[320px] sm:rounded-full sm:overflow-hidden sm:mx-auto sm:mt-8 transition-opacity duration-200 ease-out ${loaded ? 'opacity-100' : 'opacity-0'}`}>
          <Image
            src="/examples/pt.jpg"
            alt="Personal Trainer Hero"
            fill
            className="object-cover"
            priority
            onLoadingComplete={() => setLoaded(true)}
          />
          <div className="absolute inset-0 bg-gradient-to-b from-transparent to-black/90 sm:bg-none" />
        </div>
        <div className="px-4 text-center mt-6 sm:mt-8">
          <h1 className="text-4xl font-bold text-white">Elite Fit Coaching</h1>
          <p className="text-white/80 text-lg mt-2 max-w-md mx-auto">
            Helping you become your strongest self — online & in-person personal training in Dublin.
            <br />
            <span className="text-sm text-white/60">Certified · Results-Driven · 1-on-1 Coaching</span>
          </p>
          <div className="flex items-center justify-center gap-2 text-sm text-green-400 font-semibold mt-3">
            <FaCheckCircle className="text-green-400" />
            Fully Certified Personal Trainer
          </div>
        </div>
      </section>

      <div className="px-6 pt-6">
        <section className="max-w-md mx-auto mb-18 flex flex-col gap-4">
          {links.map((link, idx) => (
            <Link
              key={idx}
              href={link.href}
              target={link.href.startsWith('http') ? '_blank' : undefined}
              rel={link.href.startsWith('http') ? 'noopener noreferrer' : undefined}
              className={`py-3 px-6 rounded-full font-semibold transition flex items-center justify-start text-white bg-pink-600 hover:bg-pink-500`}
            >
              {link.icon}
              <span>{link.label}</span>
            </Link>
          ))}
        </section>

        <section className="max-w-xl mx-auto mb-12 border-t border-white/10 pt-12">
          <h2 className={sectionTitle}>Services Offered</h2>
          <ul className="space-y-3 text-white/80">
            {[
              '1-on-1 Personal Training',
              'Online Fitness Coaching',
              'Custom Meal Plans',
              'Strength & Conditioning Programs',
              'Injury Prevention & Mobility Work',
              'Beginner to Advanced Levels',
              'Flexible Session Times & Packages'
            ].map((text, i) => (
              <li key={i} className="flex items-start gap-2">
                <FaCheckCircle className="text-pink-500 w-5 h-5 flex-shrink-0 mt-1 sm:mt-0" />
                {text}
              </li>
            ))}
          </ul>
        </section>

        <section className="max-w-xl mx-auto mb-12 border-t border-white/10 pt-12">
          <h2 className={sectionTitle}>Weekly Class Schedule</h2>
          <p className="text-white/60 mb-4">Join our group classes throughout the week — open to all levels!</p>
          <div className="overflow-x-auto">
            <table className="min-w-full text-white/80 border border-white/10">
              <thead>
                <tr className="bg-white/5">
                  <th className="text-left px-4 py-2 font-semibold">Day</th>
                  <th className="text-left px-4 py-2 font-semibold">Time</th>
                  <th className="text-left px-4 py-2 font-semibold">Class</th>
                  <th className="text-left px-4 py-2 font-semibold">Location</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className="px-4 py-2">Monday</td>
                  <td className="px-4 py-2">7PM</td>
                  <td className="px-4 py-2">HIIT</td>
                  <td className="px-4 py-2">Lucan Gym</td>
                </tr>
                <tr className="bg-white/5">
                  <td className="px-4 py-2">Wednesday</td>
                  <td className="px-4 py-2">6PM</td>
                  <td className="px-4 py-2">Strength Training</td>
                  <td className="px-4 py-2">Rathmines Studio</td>
                </tr>
                <tr>
                  <td className="px-4 py-2">Friday</td>
                  <td className="px-4 py-2">7AM</td>
                  <td className="px-4 py-2">Sunrise Mobility</td>
                  <td className="px-4 py-2">Clontarf Seafront</td>
                </tr>
                <tr className="bg-white/5">
                  <td className="px-4 py-2">Saturday</td>
                  <td className="px-4 py-2">11AM</td>
                  <td className="px-4 py-2">Bootcamp</td>
                  <td className="px-4 py-2">Phoenix Park</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        <section className="max-w-xl mx-auto mb-12">
          <h2 className={sectionTitle}>Client Feedback</h2>
          <p className="text-white/60 mb-4">
            Dozens of happy clients across Dublin and online — see more reviews on Google and Instagram.
          </p>
          <div className="space-y-4 text-white font-serif">
            <blockquote className="border-l-4 border-pink-600 pl-4 italic">
              “I lost 10kg in 3 months thanks to Elite Fit Coaching. Life changing.”
              <footer className="mt-1 text-sm text-white/60">— Claire, Dublin</footer>
            </blockquote>
            <blockquote className="border-l-4 border-pink-600 pl-4 italic">
              “The only PT who actually listened to my goals and built around them.”
              <footer className="mt-1 text-sm text-white/60">— Jack, Lucan</footer>
            </blockquote>
          </div>
        </section>

        <section className="max-w-xl mx-auto mb-12 border-t border-white/10 pt-12">
        <h2 className={sectionTitle}>Areas Covered</h2>
        <p className="text-white/60 mb-4">
            Serving clients in the Dublin area including Lucan, Rathmines, Clontarf, and more.
        </p>
        <div className="rounded overflow-hidden shadow aspect-video">
            <iframe
            className="w-full h-full"
            src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d23814.998181625587!2d-6.386!3d53.344!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x48670e9e4b2c1f33%3A0x2607a2bd79ff7e69!2sDublin!5e0!3m2!1sen!2sie!4v1689387291234!5m2!1sen!2sie"
            allowFullScreen
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            title="Google Maps View"
            ></iframe>
        </div>
        </section>

        <section className="max-w-xl mx-auto mb-16 border-t border-white/10 pt-12">
          <h2 className={sectionTitle}>Get in Touch</h2>
          <form action="https://formspree.io/f/your-form-id" method="POST" className="space-y-4">
            <input type="text" name="name" required placeholder="Your name" className="w-full px-4 py-3 rounded border" />
            <input type="email" name="email" required placeholder="Your email" className="w-full px-4 py-3 rounded border" />
            <textarea name="message" required rows={5} placeholder="Your message" className="w-full px-4 py-3 rounded border"></textarea>
            <button type="submit" className="w-full bg-pink-600 hover:bg-pink-500 text-white py-3 rounded font-semibold">
              Send
            </button>
          </form>
        </section>
      </div>

      <footer className="text-center text-white/40 text-sm mt-16 mb-8 bg-black">
        <p>&copy; {new Date().getFullYear()} Elite Fit Coaching</p>
      </footer>
    </main>
  );
}
