'use client';

import Link from 'next/link';
import Image from 'next/image';
import {
  FaArrowLeft,
  FaEnvelope,
  FaPhoneAlt,
  FaInstagram,
  FaWhatsapp,
  FaMapMarkerAlt,
  FaCheckCircle
} from 'react-icons/fa';
import { useState } from 'react';

export default function YogaStudioPage() {
    const [loaded, setLoaded] = useState(false);
  
    const Divider = () => (
      <div className="w-full max-w-xs mx-auto h-px bg-gradient-to-r from-green-200 via-green-300 to-green-200 my-16 opacity-70"></div>
    );  
  
    const links = [
      {
        label: 'Book a Class Online',
        href: '#',
        icon: <FaCheckCircle className="w-5 h-5 mr-3" />
      },
      {
        label: 'Message us on WhatsApp',
        href: '#',
        icon: <FaWhatsapp className="w-5 h-5 mr-3" />
      },
      {
        label: 'Follow us on Instagram',
        href: '#',
        icon: <FaInstagram className="w-5 h-5 mr-3" />
      },
      {
        label: 'Email us with any questions',
        href: 'mailto:info@yogaflow.ie',
        icon: <FaEnvelope className="w-5 h-5 mr-3" />
      }
    ];
  
    const sectionTitle =
      'text-3xl tracking-wide uppercase text-center text-green-700 font-bold mb-4 pb-1 font-yoga';
  
    return (
      <main className="bg-gradient-to-b from-green-50 via-emerald-100 to-green-50 text-zinc-800 min-h-screen px-6 pt-25 font-sans">
        <section className="w-full flex flex-col items-center mb-16">
          <div
            className={`w-[180px] h-[180px] sm:w-[220px] sm:h-[220px] relative overflow-hidden border-4 border-green-300 rounded-full shadow-xl transition-all duration-500 ease-out ${
              loaded ? 'opacity-100 scale-100' : 'opacity-0 scale-95'
            }`}
          >
            <Image
              src="/examples/yoga-studio.jpg"
              alt="Yoga Studio Owner"
              fill
              className="object-cover filter contrast-110"
              priority
              onLoadingComplete={() => setLoaded(true)}
            />
          </div>
          <h1 className="text-5xl font-yoga font-bold mt-8 text-center text-green-900">Yoga Flow Studio</h1>
          <p className="text-green-800 text-lg mt-2 text-center italic">
            Find stillness, strength, and serenity
          </p>
        </section>
  
        <section className="max-w-md mx-auto mb-18 flex flex-col gap-4 mb-16">
          {links.map((link, idx) => (
            <Link
              key={idx}
              href={link.href}
              target={link.href.startsWith('http') ? '_blank' : undefined}
              rel={link.href.startsWith('http') ? 'noopener noreferrer' : undefined}
              className="py-3 px-5 bg-green-200 hover:bg-green-300 text-green-900 font-semibold rounded-full shadow-sm transition flex items-center"
            >
              {link.icon}
              <span>{link.label}</span>
            </Link>
          ))}
        </section>
  
        <Divider />
  
        <section className="max-w-xl mx-auto mb-16">
          <h2 className={sectionTitle}>About Us</h2>
          <p className="text-green-800 leading-relaxed">
              At Yoga Flow Studio, our mission is to create a warm, inclusive space where beginners and
              experienced yogis alike can practice and grow. Led by certified instructor Aoife Byrne,
              our classes focus on mindfulness, breath, and movement.
          </p>
        </section>
  
        <Divider />
  
        <section className="max-w-3xl mx-auto mb-16">
          <h2 className={sectionTitle}>The Yoga Flow Experience</h2>
          <p className="text-green-800 leading-relaxed mb-8">
              Yoga Flow is where you can find balance, harmony, and energy renewal amidst the
              hectic bustle of everyday pressures and deadlines. Relax and enjoy a personalized yoga
              experience in our heated studio.
          </p>
  
          <div className="grid gap-6 md:grid-cols-2 mb-16">
              {[
              {
                  title: 'Strength & Cardio Benefits',
                  body:
                  "Yoga isn't just about stillness. Flow through powerful sequences that build muscle and gently elevate heart rate—helping you move better every day."
              },
              {
                  title: 'Stress Relief and Recovery',
                  body:
                  'Use mindful breathing and movement to dissolve tension and find calm. Our serene space is your sanctuary for mental clarity and recovery.'
              },
              {
                  title: 'Flexibility',
                  body:
                  'Increase flexibility and fluid movement as you stretch, strengthen, and lengthen your muscles. Feel lighter and more at ease in your body.'
              },
              {
                  title: 'Fat Loss and Calorie Burn',
                  body:
                  'Our dynamic yoga classes support fat loss and metabolic boost while offering a sustainable and joyful path to physical wellness.'
              },
              {
                  title: 'Friendly, Welcoming Community',
                  body:
                  'Step into a supportive space filled with like-minded people. We value connection, kindness, and a shared journey toward well-being.'
              },
              {
                  title: 'Suitable for All Levels',
                  body:
                  'Whether you’re brand new or an experienced yogi, our classes offer modifications and guidance to help you feel confident and grow.'
              }
              ].map((benefit, i) => (
              <div
                  key={i}
                  className="bg-white/60 rounded-lg border border-green-200 p-5 shadow-sm"
              >
                  <h3 className="text-lg font-semibold text-green-900 mb-1">{benefit.title}</h3>
                  <p className="text-green-800 text-sm leading-relaxed">{benefit.body}</p>
              </div>
              ))}
          </div>
        </section>
  
        <Divider />
  
        <section className="max-w-5xl mx-auto mb-16 px-4">
          <h2 className={sectionTitle}>Inside the Studio</h2>
  
          {/* Image Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-8">
            {['yoga1.jpg', 'yoga2.jpg', 'yoga3.jpg', 'yoga4.jpg', 'yoga5.jpg', 'yoga6.jpg'].map((src, i) => (
              <div key={i} className="overflow-hidden rounded-lg shadow">
                <Image
                  src={`/examples/${src}`}
                  alt={`Yoga Studio Image ${i + 1}`}
                  width={400}
                  height={300}
                  className="object-cover w-full h-full hover:scale-105 transition-transform duration-300"
                />
              </div>
            ))}
          </div>
  
          {/* Instagram CTA */}
          <div className="bg-green-50 border border-green-100 rounded-xl px-6 py-6 text-center shadow-sm">
            <p className="text-green-800 text-lg font-medium mb-2">Follow us on Instagram for daily vibes, behind-the-scenes, and studio updates</p>
            <a
              href="https://instagram.com/yourstudio" // replace with actual URL
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block mt-2 text-green-900 font-semibold hover:underline"
            >
              @yogaflowstudio
            </a>
          </div>
        </section>
  
        <Divider />
  
        <section className="max-w-xl mx-auto mb-16 px-4">
          <h2 className={sectionTitle}>Class Schedule</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 text-sm text-green-800 font-medium border-t border-b border-green-100 divide-y sm:divide-y-0 sm:divide-x">
            <div className="py-4 px-4 text-center">
              <div className="text-xl mb-1">🧘</div>
              <div>Mon & Wed</div>
              <div className="text-green-600 text-xs">7:00am – Sunrise Flow</div>
            </div>
            <div className="py-4 px-4 text-center">
              <div className="text-xl mb-1">🌙</div>
              <div>Tue & Thu</div>
              <div className="text-green-600 text-xs">6:30pm – Yin Yoga</div>
            </div>
            <div className="py-4 px-4 text-center">
              <div className="text-xl mb-1">🔥</div>
              <div>Saturday</div>
              <div className="text-green-600 text-xs">10:00am – Power Vinyasa</div>
            </div>
          </div>
        </section>
        
        <Divider />
  
        <section className="max-w-xl mx-auto mb-16">
          <h2 className={sectionTitle}>Membership Options</h2>
          <div className="space-y-6">
              <div className="border border-green-300 rounded-xl p-5 shadow-sm bg-white/50">
              <h3 className="text-xl font-semibold text-green-900 mb-1">Drop-in Class</h3>
              <p className="text-green-700 text-sm mb-2 italic">Perfect for casual yogis or visitors</p>
              <span className="text-2xl font-bold text-green-900">€15</span>
              </div>
  
              <div className="border border-emerald-400 rounded-xl p-6 shadow-md bg-green-100 relative">
              <div className="absolute top-0 right-0 bg-emerald-500 text-white text-xs font-semibold px-3 py-1 rounded-bl-lg">
                  Most Popular
              </div>
              <h3 className="text-xl font-semibold text-green-900 mb-1">Monthly Unlimited</h3>
              <p className="text-green-700 text-sm mb-2 italic">Unlimited access to all classes</p>
              <span className="text-2xl font-bold text-green-900">€70</span>
              </div>
  
              <div className="border border-green-300 rounded-xl p-5 shadow-sm bg-white/50">
              <h3 className="text-xl font-semibold text-green-900 mb-1">10-Class Pass</h3>
              <p className="text-green-700 text-sm mb-2 italic">Use anytime within 3 months</p>
              <span className="text-2xl font-bold text-green-900">€120</span>
              </div>
          </div>
        </section>
  
        <Divider />
  
        <section className="max-w-5xl mx-auto mb-20 px-4">
          <h2 className={sectionTitle}>Visit Us</h2>
          <div className="grid md:grid-cols-2 gap-10 items-center">
            {/* Location Info */}
            <div className="bg-white/60 border border-green-200 rounded-xl p-6 shadow-sm">
              <h3 className="text-xl font-semibold text-green-900 mb-2">Our Studio</h3>
              <p className="text-green-800 mb-3">
                YogaFlow Studio <br />
                23 Camden Street, Dublin 2
              </p>
              <p className="text-green-700 text-sm italic">
                Just a 5-minute walk from Harcourt Luas Stop
              </p>
  
              <div className="mt-6 space-y-2 text-green-900 text-sm">
                <p className="flex items-center">
                  <FaMapMarkerAlt className="mr-2 w-4 h-4 text-green-600" />
                  Find us easily on Google Maps
                </p>
                <p className="flex items-center">
                  <FaPhoneAlt className="mr-2 w-4 h-4 text-green-600" />
                  <a href="tel:0851234567" className="hover:underline">085 123 4567</a>
                </p>
                <p className="flex items-center">
                  <FaEnvelope className="mr-2 w-4 h-4 text-green-600" />
                  <a href="mailto:info@yogaflow.ie" className="hover:underline">info@yogaflow.ie</a>
                </p>
              </div>
            </div>
  
            {/* Embedded Map */}
            <div className="aspect-video rounded-xl overflow-hidden border border-green-200 shadow-sm">
              <iframe
                className="w-full h-full"
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d2380.288780763183!2d-6.795850684153349!3d53.5544926800266!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x48676dd4b9e1e131%3A0x260b98cc0663df63!2sTrim%2C%20Co.%20Meath!5e0!3m2!1sen!2sie!4v1720702158000!5m2!1sen!2sie"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                title="Yoga Studio Location"
              ></iframe>
            </div>
          </div>
        </section>
  
        <footer className="text-center text-green-800 text-sm pt-6 pb-4">
          <p>&copy; {new Date().getFullYear()} YogaFlow Studio — All rights reserved</p>
        </footer>
  
      </main>
    );
  }