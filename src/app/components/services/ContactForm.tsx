'use client';

import { useState } from 'react';
import { FaWhatsapp, FaEnvelope, FaInstagram, FaLinkedin } from 'react-icons/fa';

export default function ContactForm() {
  const [status, setStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [submittedEmail, setSubmittedEmail] = useState('');

  return (
<section className="relative w-screen -mx-6 mb-16 py-16 px-6 bg-gradient-to-br from-[#3a3f47] via-[#2c3136] to-[#1f2225] shadow-xl overflow-hidden border border-white/10">
  <div className="max-w-2xl w-full mx-auto px-4 flex flex-col items-center justify-center">
    <h2 className="text-3xl font-bold mb-8 text-white/90">Interested?</h2>
      <p className="text-white/70 text-lg mb-8">
        Whether you know exactly what you need or you're just exploring, feel free to reach out. I'm happy to answer any questions.
      </p>

      <div className="w-full space-y-3">
        {/* WhatsApp */}
        <a
          href="https://wa.me/353864044596"
          target="_blank"
          rel="noopener noreferrer"
          className="w-full flex items-center gap-3 py-3 px-5 rounded-lg
                     text-white/90 font-medium
                     bg-white/5 border border-white/10 
                     hover:bg-[#a78bfa]/10 hover:border-[#c4b5fd] hover:shadow-[0_0_12px_rgba(167,139,250,0.3)]
                     transition duration-200 ease-in-out"
        >
          <FaWhatsapp className="w-4 h-4 text-green-400 shrink-0" />
          <span className="block font-bold">Message me on WhatsApp</span>
        </a>

        {/* Email */}
        <a
          href="mailto:mail@jake.ie"
          className="w-full flex items-center gap-3 py-3 px-5 rounded-lg
                     text-white/90 font-medium
                     bg-white/5 border border-white/10 
                     hover:bg-[#a78bfa]/10 hover:border-[#c4b5fd] hover:shadow-[0_0_12px_rgba(167,139,250,0.3)]
                     transition duration-200 ease-in-out"
        >
          <FaEnvelope className="w-4 h-4 text-gray-500 shrink-0" />
          <span className="block font-bold">Email me directly</span>
        </a>

        {/* Instagram */}
        <a
          href="https://instagram.com/jake.mcdermo"
          target="_blank"
          rel="noopener noreferrer"
          className="w-full flex items-center gap-3 py-3 px-5 rounded-lg
                     text-white/90 font-medium
                     bg-white/5 border border-white/10 
                     hover:bg-[#a78bfa]/10 hover:border-[#c4b5fd] hover:shadow-[0_0_12px_rgba(167,139,250,0.3)]
                     transition duration-200 ease-in-out"
        >
          <FaInstagram className="w-4 h-4 text-pink-400 shrink-0" />
          <span className="block font-bold">Message me on Instagram</span>
        </a>

        <a
          href="https://www.linkedin.com/in/jake-mcdermott-65a221359/" // ← Replace with your actual LinkedIn URL
          target="_blank"
          rel="noopener noreferrer"
          className="w-full flex items-center gap-3 py-3 px-5 rounded-lg
                    text-white/90 font-medium
                    bg-white/5 border border-white/10 
                    hover:bg-[#a78bfa]/10 hover:border-[#c4b5fd] hover:shadow-[0_0_12px_rgba(167,139,250,0.3)]
                    transition duration-200 ease-in-out"
        >
          <FaLinkedin className="w-4 h-4 text-blue-400 shrink-0" />
          <span className="block font-bold">Connect on LinkedIn</span>
        </a>
      </div>

      <div className="w-full mt-10">
        <p className="text-white/70 text-sm mb-2">
          Not ready to chat yet? Just drop your email and I’ll follow up:
        </p>
        <form
          onSubmit={async (e: React.FormEvent<HTMLFormElement>) => {
            e.preventDefault();
            const form = e.currentTarget;
            const formData = new FormData(form);
            const email = formData.get('email') as string;

            const res = await fetch('/api/email', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ email }),
            });

            if (res.ok) {
              setSubmittedEmail(email);
              setStatus('success');
              form.reset();
            } else {
              setStatus('error');
            }
          }}
          className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3"
        >
          <input
            type="email"
            name="email"
            required
            placeholder="you@example.com"
            className="w-full flex-1 px-4 py-3 rounded-md bg-white/10 border border-white/20 text-white placeholder-white/60 focus:outline-none focus:ring-2 focus:ring-[#a78bfa]/50 transition"
          />

          <button
            type="submit"
            className="w-full sm:w-auto px-4 py-3 bg-[#a78bfa]/20 text-white font-semibold text-base rounded-md border border-white/10 
                      hover:bg-[#a78bfa]/30 hover:border-[#c4b5fd] hover:shadow-[0_0_12px_rgba(167,139,250,0.3)]
                      transition duration-200 ease-in-out cursor-pointer"
          >
            Notify Me
          </button>

          {status === 'success' && (
            <p className="text-green-400 text-sm mt-2 sm:mt-0 sm:ml-4">
              Thanks! I'll follow up at <strong>{submittedEmail}</strong>
            </p>
          )}
          {status === 'error' && (
            <p className="text-red-400 text-sm mt-2 sm:mt-0 sm:ml-4">
              Something went wrong. Please try again.
            </p>
          )}
        </form>
      </div>
      </div>
    </section>
  );
}
