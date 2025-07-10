'use client';

import Link from 'next/link';
import Image from 'next/image';
import {
  FaArrowLeft,
  FaEnvelope,
  FaPhoneAlt,
  FaInstagram,
  FaWhatsapp,
  FaCheckCircle,
  FaMapMarkerAlt,
  FaBook
} from 'react-icons/fa';
import { useState } from 'react';

export default function BJJGymPage() {
  const [loaded, setLoaded] = useState(false);

  const links = [
    {
      label: 'Call us now to book your free trial',
      href: 'tel:0851234567',
      icon: <FaPhoneAlt className="w-5 h-5 mr-3" />
    },
    {
      label: 'Email us with any questions',
      href: 'mailto:info@dublinbjj.ie',
      icon: <FaEnvelope className="w-5 h-5 mr-3" />
    },
    {
      label: 'Follow us on Instagram',
      href: '#',
      icon: <FaInstagram className="w-5 h-5 mr-3" />
    },
    {
      label: 'Message us on WhatsApp',
      href: '#',
      icon: <FaWhatsapp className="w-5 h-5 mr-3" />
    },
    {
      label: 'Sign up to our GymDesk booking system',
      href: '#',
      icon: <FaBook className="w-5 h-5 mr-3" />
    }
  ];

  const sectionTitle = 'text-3xl font-bold mb-6 text-zinc-100';

  return (
    <main className="bg-[#121212] text-zinc-100 min-h-screen px-6 py-12">
      <div className="max-w-xl mx-auto w-full mb-8">
        <Link href="/services" className="inline-flex items-center hover:text-white transition text-sm">
          <FaArrowLeft className="mr-2 w-3 h-3" />
          Back to Services
        </Link>
      </div>

      <section className="w-full flex flex-col items-center mb-12">
        <div
          className={`w-[180px] h-[180px] sm:w-[250px] sm:h-[200px] relative rounded-full overflow-hidden border-4 border-red-700 shadow-lg transition-all duration-500 ease-out ${loaded ? 'opacity-100 scale-100' : 'opacity-0 scale-95'}`}
        >
          <Image
            src="/examples/martial-arts-gym.jpg"
            alt="Dublin BJJ Gym"
            fill
            className="object-cover"
            priority
            onLoadingComplete={() => setLoaded(true)}
          />
        </div>
        <h1 className="text-4xl font-bold mt-12 text-center">Dublin BJJ Gym</h1>
        <p className="text-zinc-400 text-lg mt-2 text-center">
          Learn self-defence, build confidence, and get fit with world-class Jiu-Jitsu coaching.
          <br />
          <span className="text-sm text-zinc-500">Beginner Friendly · Kids & Adults · Free Trial Available</span>
        </p>
      </section>

      <section className="max-w-md mx-auto mb-18 flex flex-col gap-4">
        {links.map((link, idx) => (
          <Link
            key={idx}
            href={link.href}
            target={link.href.startsWith('http') ? '_blank' : undefined}
            rel={link.href.startsWith('http') ? 'noopener noreferrer' : undefined}
            className="py-3 px-6 rounded-full font-semibold transition flex items-center justify-start bg-red-700 text-white hover:bg-red-600"
          >
            {link.icon}
            <span>{link.label}</span>
          </Link>
        ))}
      </section>

      <section className="max-w-xl mx-auto mb-12 border-t border-zinc-800 pt-12">
        <h2 className={sectionTitle}>What We Offer</h2>
        <ul className="list-disc list-inside space-y-2 text-zinc-300">
          {[
            'Brazilian Jiu-Jitsu (Adults & Kids)',
            'No-Gi Submission Grappling',
            'Self-Defence Classes',
            'Beginner Intro Courses',
            'Competition Training',
            'Private Coaching',
            'Open Mats & Community Events',
            'Strength & Conditioning',
            'Women-Only BJJ Classes'
          ].map((text, i) => (
            <li key={i} className="flex items-start gap-2">
              <FaCheckCircle className="text-red-700 w-5 h-5 flex-shrink-0 mt-1 sm:mt-0" />
              {text}
            </li>
          ))}
        </ul>
      </section>

      <section className="max-w-xl mx-auto mb-12 border-t border-zinc-800 pt-12">
        <h2 className={sectionTitle}>Visit Our Gym</h2>
        <p className="text-zinc-400 mb-4">
          We're located near Camden Street, Dublin 2 — a short walk from the Luas and city centre.
        </p>
        <div className="aspect-video rounded overflow-hidden shadow mb-4">
          <iframe
            className="w-full h-full"
            src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d2381.576879658246!2d-6.266832884185811!3d53.33356797997986!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x48670e83cf59c7b5%3A0x4c2d72e515e7b84f!2s21%20Camden%20Street%20Lower%2C%20Saint%20Kevin's%2C%20Dublin%202%2C%20D02%20W086%2C%20Ireland!5e0!3m2!1sen!2sie!4v1720187820000!5m2!1sen!2sie"
            allowFullScreen
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            title="Gym Location Map"
          ></iframe>
        </div>
        <Link
          href="https://www.google.com/maps/dir/?api=1&destination=53.339797,-6.267823"
          target="_blank"
          rel="noopener noreferrer"
          className="py-3 px-6 rounded-full font-semibold transition flex items-center justify-start bg-red-700 text-white hover:bg-red-600"
        >
          <FaMapMarkerAlt className="w-5 h-5 mr-3" />
          Get Directions
        </Link>
      </section>

      <section className="max-w-xl mx-auto mb-12 border-t border-zinc-800 pt-12">
        <h2 className={sectionTitle}>Membership Pricing</h2>
        <div className="space-y-6">
          {[{
            title: 'Unlimited Monthly',
            desc: 'Train as often as you like, includes all classes.',
            price: '€100 / month'
          }, {
            title: '2 Classes Per Week',
            desc: 'Ideal for those balancing other commitments.',
            price: '€70 / month'
          }, {
            title: 'Kids Membership',
            desc: 'Kids BJJ program (ages 6–13).',
            price: '€60 / month'
          }, {
            title: 'Drop-In Class',
            desc: 'Perfect for visitors or occasional training.',
            price: '€15 / session'
          }].map((plan, i) => (
            <div key={i} className="bg-zinc-900 p-6 rounded shadow border border-zinc-800">
              <h3 className="text-xl font-semibold mb-2 text-white">{plan.title}</h3>
              <p className="text-zinc-400 mb-2">{plan.desc}</p>
              <p className="text-lg font-bold text-white">{plan.price}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="max-w-xl mx-auto mb-12 border-t border-zinc-800 pt-12">
        <h2 className={sectionTitle}>See Us On Instagram</h2>
        <p className="text-zinc-400 mb-4">
          Follow{' '}
          <a
            href="https://instagram.com/dublinbjj"
            target="_blank"
            rel="noopener noreferrer"
            className="text-red-500 underline hover:text-red-400"
          >
            @dublinbjj
          </a>{' '}
          for class highlights, techniques, and gym updates.
        </p>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {[1, 2, 3, 4, 5, 6].map((_, i) => (
            <div key={i} className="aspect-square bg-zinc-800 rounded overflow-hidden">
              <Image
                src={`/examples/martial-arts-gym-insta/insta${i + 1}.jpg`}
                alt={`Instagram preview ${i + 1}`}
                width={300}
                height={300}
                className="object-cover w-full h-full"
              />
            </div>
          ))}
        </div>
      </section>

      <section className="max-w-xl mx-auto mb-12 border-t border-zinc-800 pt-12">
        <h2 className={sectionTitle}>Student Testimonials</h2>
        <p className="text-zinc-400 mb-4">
          5-star rated BJJ gym in Dublin. Hear what our members are saying:
        </p>
        <div className="space-y-4 text-zinc-200 leading-relaxed">
          {[{
            quote: 'I was nervous to try BJJ but the coaches and teammates made me feel right at home.',
            name: 'Aoife, Rathmines'
          }, {
            quote: 'Great vibe, excellent instruction, and serious rolls every night.',
            name: 'James, Clontarf'
          }].map((rev, i) => (
            <blockquote key={i} className="border-l-4 border-red-700 pl-4 italic">
              “{rev.quote}”
              <footer className="mt-1 text-sm text-zinc-500">{rev.name}</footer>
            </blockquote>
          ))}
        </div>
        <p className="mt-6 text-sm text-zinc-500">
          Read more on{' '}
          <Link
            href="https://www.google.com/search?q=bjj-team-dublin+reviews"
            target="_blank"
            rel="noopener noreferrer"
            className="text-red-500 underline hover:text-red-400"
          >
            Google Reviews →
          </Link>
        </p>
      </section>

      <section className="max-w-xl mx-auto mb-12 border-t border-zinc-800 pt-12">
        <h2 className={sectionTitle}>Book Your Free Trial</h2>
        <form action="https://formspree.io/f/your-form-id" method="POST" className="space-y-4">
          <input type="text" name="name" required placeholder="Your name" className="w-full px-4 py-3 rounded border border-zinc-700 bg-zinc-900 text-white placeholder-zinc-400" />
          <input type="email" name="email" required placeholder="Your email" className="w-full px-4 py-3 rounded border border-zinc-700 bg-zinc-900 text-white placeholder-zinc-400" />
          <textarea name="message" required rows={5} placeholder="Tell us your goals or experience level" className="w-full px-4 py-3 rounded border border-zinc-700 bg-zinc-900 text-white placeholder-zinc-400"></textarea>
          <button type="submit" className="w-full bg-red-700 hover:bg-red-600 text-white py-3 rounded font-semibold">
            Send
          </button>
        </form>
      </section>

      <footer className="text-center text-zinc-500 text-sm mt-16">
        <p>&copy; {new Date().getFullYear()} Dublin BJJ Gym</p>
      </footer>
    </main>
  );
}