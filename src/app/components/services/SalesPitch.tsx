'use client';

import { useState } from 'react';
import { FaChevronDown } from 'react-icons/fa';

const principles = [
  {
    title: 'Communicate clearly.',
    detail:
      "Let visitors feel your purpose right away - who you are, what you offer and how you serve them. Keep it clear, grounded and effortless to understand.",
  },
  {
    title: 'Build trust.',
    detail:
      "In today’s world, social proof is essential. People want reassurance you're the real deal - reviews, testimonials, a Google listing and active social links all build instant trust.",
  },
  {
    title: 'Convert into leads or sales.',
    detail:
      "Your site should make it effortless to contact you, book you or buy from you. Clear calls to action, fast loading and no distractions. That's how your website earns its keep.",
  },
];

export default function WebsitePrinciples() {
  const [open, setOpen] = useState<number | null>(null);

  return (
    <section className="max-w-2xl mx-auto mt-16 mb-16 px-4">
      <h2 className="text-3xl font-bold mb-8 text-white">
        What your website should do
      </h2>

      <div className="space-y-4">
        {principles.map(({ title, detail }, i) => {
          const isOpen = open === i;
          return (
            <div
              key={i}
              onClick={() => setOpen(isOpen ? null : i)}
              className={`px-4 py-3 rounded-lg border transition cursor-pointer 
                ${
                  isOpen
                    ? 'bg-[#a78bfa]/10 border-[#a78bfa]/30'
                    : 'bg-white/5 border-white/10 hover:border-[#a78bfa]/30'
                }`}
            >
              <div className="flex justify-between items-center">
                <h3
                  className={`text-xl font-semibold ${
                    isOpen ? 'text-[#a78bfa]' : 'text-white'
                  }`}
                >
                  {title}
                </h3>
                <FaChevronDown
                  className={`w-4 h-4 transition-transform duration-200 ${
                    isOpen ? 'rotate-180 text-[#a78bfa]' : 'text-white/50'
                  }`}
                />
              </div>
              {isOpen && (
                <p className="mt-2 text-white/80 leading-relaxed">
                  {detail}
                </p>
              )}
            </div>
          );
        })}
      </div>

      <div className="border-t border-white/10 mt-16"></div>
    </section>
  );
}
