'use client';

import Link from 'next/link';
import Image from 'next/image';
import {
  FaArrowLeft,
  FaEnvelope,
  FaPhoneAlt,
  FaInstagram,
  FaWhatsapp,
  FaBook
} from 'react-icons/fa';
import { Poppins, Inter } from 'next/font/google';
import Slideshow from '../../components/services/Slideshow'

const poppins = Poppins({ subsets: ['latin'], weight: ['400', '600', '700'], variable: '--font-poppins' });
const inter = Inter({ subsets: ['latin'], weight: ['400', '500'], variable: '--font-inter' });

export default function BJJGymPage() {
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
  
    const sectionTitle = 'text-4xl font-bold text-red-900 mb-4 text-center';
  
    return (
      <main className={`${poppins.variable} ${inter.variable} bg-[#fdfaf6] text-[#1b1b1b] min-h-screen font-sans`}>   
        <section className="relative w-full h-[40vh] sm:h-[60vh] md:h-[70vh] mb-16 overflow-hidden shadow-lg">
          <Image
            src="/examples/martial-arts-hero.jpg"
            alt="BJJ Gym"
            fill
            className="object-cover object-center"
            priority
          />
          <div className="absolute inset-0 bg-red-900/60" />
          <div className="absolute inset-0 flex flex-col items-center justify-center px-6">
            <div className="bg-white/90 backdrop-blur-sm px-6 py-8 rounded text-center shadow-xl max-w-2xl">
              <h1 className="text-3xl sm:text-4xl font-bold font-japanese mb-4 text-red-900 drop-shadow-[0_2px_6px_rgba(0,0,0,0.1)]">
                IRON TEMPLE BJJ
              </h1>
              <p className="text-lg sm:text-xl text-zinc-700 max-w-md mx-auto drop-shadow-sm">
                Dublin's premier BJJ academy. Start your journey today.
              </p>
            </div>
          </div>
        </section>
  
        <section className="max-w-md mx-auto mb-16 px-4 flex flex-col gap-4">
          <h2 className={sectionTitle}>Get in Touch</h2>
          {links.map((link, idx) => (
            <Link
              key={idx}
              href={link.href}
              target={link.href.startsWith('http') ? '_blank' : undefined}
              rel={link.href.startsWith('http') ? 'noopener noreferrer' : undefined}
              className="py-3 px-6 rounded-full font-semibold transition flex items-center justify-start bg-red-600 text-white hover:bg-red-500"
            >
              {link.icon}
              <span className="text-sm sm:text-base">{link.label}</span>
            </Link>
          ))}
        </section>
  
        <section className="max-w-3xl mx-auto mb-16 px-4">
          <h2 className={sectionTitle}>Membership Options</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 gap-6">
            {[
              { title: 'Unlimited Membership', price: '€100 / month', desc: 'Train as often as you like. Includes all classes, open mats, and events.', popular: true },
              { title: '2 Classes per Week', price: '€70 / month', desc: 'Perfect for those with a busy schedule who still want consistent training.' },
              { title: 'Kids BJJ', price: '€60 / month', desc: 'Ages 6–13. Safe, structured, and fun classes focused on discipline and growth.' },
              { title: 'Drop-In Class', price: '€15 / session', desc: 'One-time visit. Ideal for travelers or friends dropping by.' }
            ].map((plan, i) => (
              <div key={i} className="relative bg-white border border-zinc-200 p-6 rounded shadow-sm">
                {plan.popular && (
                  <span className="absolute top-3 right-3 bg-red-700 text-white text-xs font-semibold px-2 py-1 rounded">
                    Popular
                  </span>
                )}
                <h3 className="text-xl font-semibold text-red-800 mb-2">{plan.title}</h3>
                <p className="text-zinc-600 mb-2">{plan.desc}</p>
                <p className="text-lg font-bold text-red-900">{plan.price}</p>
              </div>
            ))}
          </div>
        </section>
  
        <section className="max-w-full px-4 mb-16">
          <h2 className={sectionTitle}>Weekly Timetable</h2>
          <div className="overflow-x-auto">
            <table className="min-w-[800px] mx-auto table-fixed border-collapse text-sm text-center">
            <thead className="bg-red-50 text-red-900">
                <tr>
                  <th className="w-24 p-2 border border-red-200">Time</th>
                  <th className="p-2 border border-red-200">Mon</th>
                  <th className="p-2 border border-red-200">Tue</th>
                  <th className="p-2 border border-red-200">Wed</th>
                  <th className="p-2 border border-red-200">Thu</th>
                  <th className="p-2 border border-red-200">Fri</th>
                  <th className="p-2 border border-red-200">Sat</th>
                </tr>
              </thead>
              <tbody className="text-zinc-800">
                <tr>
                  <td className="p-2 border border-red-100">7:00am</td>
                  <td className="bg-cyan-200 p-2">Gi All Levels</td>
                  <td className="bg-pink-300 p-2">No Gi All Levels</td>
                  <td className="bg-cyan-200 p-2">Gi All Levels</td>
                  <td className="bg-pink-300 p-2">No Gi All Levels</td>
                  <td className="bg-cyan-200 p-2">Gi All Levels</td>
                  <td className="p-2" />
                </tr>
                <tr>
                  <td className="p-2 border border-red-100">9:00am</td>
                  <td className="bg-pink-300 p-2">No Gi All Levels</td>
                  <td className="bg-cyan-200 p-2">Gi All Levels</td>
                  <td className="bg-pink-300 p-2">No Gi All Levels</td>
                  <td className="bg-cyan-200 p-2">Gi All Levels</td>
                  <td className="bg-pink-300 p-2">No Gi All Levels</td>
                  <td className="bg-yellow-200 p-2">S&C</td>
                </tr>
                <tr>
                  <td className="p-2 border border-red-100">12:00pm</td>
                  <td className="bg-cyan-200 p-2">Gi All Levels</td>
                  <td className="p-2" />
                  <td className="bg-cyan-200 p-2">Gi All Levels</td>
                  <td className="p-2" />
                  <td className="bg-cyan-200 p-2">Gi All Levels</td>
                  <td className="p-2" />
                </tr>
                <tr>
                  <td className="p-2 border border-red-100">4:30pm</td>
                  <td className="bg-lime-200 p-2">Kids (5–9) Gi</td>
                  <td className="bg-lime-200 p-2">Kids (10–13) Gi</td>
                  <td className="bg-lime-200 p-2">Kids (5–9) Gi</td>
                  <td className="bg-lime-200 p-2">Kids (10–13) Gi</td>
                  <td className="bg-pink-300 p-2">No Gi All Levels</td>
                  <td className="p-2" />
                </tr>
                <tr>
                  <td className="p-2 border border-red-100">5:00pm</td>
                  <td className="p-2" />
                  <td className="bg-blue-300 p-2">Beginner MMA</td>
                  <td className="p-2" />
                  <td className="p-2" />
                  <td className="bg-blue-300 p-2">Beginner MMA</td>
                  <td className="p-2" />
                </tr>
                <tr>
                  <td className="p-2 border border-red-100">6:00pm</td>
                  <td className="bg-purple-300 p-2">Beginner No Gi</td>
                  <td className="bg-purple-200 p-2">Beginner Gi</td>
                  <td className="bg-purple-300 p-2">Beginner No Gi</td>
                  <td className="bg-purple-200 p-2">Beginner Gi</td>
                  <td className="bg-blue-300 p-2">Beginner MMA</td>
                  <td className="p-2" />
                </tr>
                <tr>
                  <td className="p-2 border border-red-100">7:00pm</td>
                  <td className="bg-purple-400 p-2">Advanced No Gi</td>
                  <td className="bg-purple-300 p-2">Advanced Gi</td>
                  <td className="bg-purple-400 p-2">Advanced No Gi</td>
                  <td className="bg-yellow-200 p-2">Sparring Gi</td>
                  <td className="p-2" />
                  <td className="bg-purple-400 p-2">Advanced No Gi</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>
  
        <section className="max-w-3xl mx-auto mb-16 px-4">
          <h2 className={sectionTitle}>Where to Find Us</h2>
          <p className="text-center text-zinc-600 mb-6">
            SBG Dublin HQ, 13 Concorde Industrial Estate, Naas Rd, Dublin 12
          </p>
          <div className="w-full aspect-[16/9] overflow-hidden rounded shadow-lg">
            <iframe
              src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d2381.2798320707367!2d-6.348893923678791!3d53.32382117508512!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x48670c1c14aa2433%3A0x3d5f3a0152dff7ff!2sSBG%20Dublin%20HQ!5e0!3m2!1sen!2sie!4v1721216968000!5m2!1sen!2sie"
              width="100%"
              height="100%"
              style={{ border: 0 }}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            ></iframe>
          </div>
        </section>
  
        <section className="max-w-5xl mx-auto mb-16 px-4">
          <h2 className={sectionTitle}>Meet Your Coaches</h2>
          <p className="text-center text-zinc-600 mb-10">
            Our team is made up of passionate and experienced martial artists dedicated to helping you grow - on and off the mats.
          </p>
  
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              {
                name: 'Coach Liam Murphy',
                rank: '2nd Degree Black Belt',
                photo: '/examples/bjj-coach1.jpg',
                bio: '15+ years of experience. Specializes in no-gi and competition prep. Known for his attention to detail and chilled energy.'
              },
              {
                name: 'Coach Aisling Doyle',
                rank: 'Brown Belt',
                photo: '/examples/bjj-coach2.jpg',
                bio: 'Loves working with beginners and women’s classes. Focuses on flow, fundamentals, and building confidence.'
              },
              {
                name: 'Coach Mark Keane',
                rank: 'Purple Belt',
                photo: '/examples/bjj-coach3.jpg',
                bio: 'Kids class lead and wrestling nerd. Brings energy and structure to every session.'
              }
            ].map((coach, i) => (
              <div key={i} className="text-center">
                <img
                  src={coach.photo}
                  alt={coach.name}
                  className="w-32 h-32 mx-auto mb-4 rounded-full object-cover shadow-md"
                />
                <h3 className="text-xl font-semibold text-red-800">{coach.name}</h3>
                <p className="text-sm text-zinc-500 font-medium mb-2">{coach.rank}</p>
                <p className="text-sm text-zinc-600">{coach.bio}</p>
              </div>
            ))}
          </div>
        </section>
  
        <section className="max-w-4xl mx-auto mb-16 px-4">
          <h2 className={sectionTitle}>On the Mats</h2>
          <p className="text-center text-zinc-600 mb-2">
            Snapshots from recent training sessions, open mats, and events.
          </p>
          <Slideshow />
        </section>
  
        <section className="bg-red-700 text-white py-10 px-6 text-center mx-auto shadow-md">
          <h2 className="text-3xl font-bold mb-3">Got Questions?</h2>
          <p className="mb-5 text-white/90">Send us a quick message on WhatsApp and we’ll get right back to you.</p>
          <a
            href="https://wa.me/353851234567"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 bg-white text-red-700 font-semibold py-3 px-6 rounded-full hover:bg-zinc-100 transition"
          >
            <FaWhatsapp className="w-5 h-5" />
            Message us on WhatsApp
          </a>
        </section>
  
        <footer className="text-center text-xs bg-red-700 text-white pt-4 pb-4">
          <p>© {new Date().getFullYear()} Iron Temple BJJ. Made by Jake.ie.</p>
        </footer>
      </main>
    );
  }
  