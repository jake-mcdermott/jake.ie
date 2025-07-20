'use client';

import { useState } from 'react';
import { FaChevronDown } from 'react-icons/fa';
import { AnimatePresence, motion } from 'framer-motion';

const faqSections = [
  {
    title: 'Getting Started',
    items: [
      {
        q: 'What do I need to send you?',
        a: "Just your business details, any photos or branding you have, and your preferences. We’ll handle the rest."
      },
      {
        q: 'How long does it take?',
        a: 'Usually under 7 days from when you send your info. Often quicker.'
      },
      {
        q: 'Can I preview the site before it goes live?',
        a: 'Yes. You’ll get a private preview link to review and request edits before anything goes public.'
      }
    ]
  },
  {
    title: 'Pricing & Plans',
    items: [
      {
        q: 'How much does it cost?',
        a: "There's a €300 once-off build fee and €25 monthly fee for maintenance. (~£170 / $215 setup, ~£21 / $27 monthly)"
      },
      {
        q: 'Why is there a monthly fee?',
        a: 'Your monthly fee covers hosting, domain, security updates, and unlimited small changes. No hidden charges.'
      },
      {
        q: 'Can I cancel the monthly plan?',
        a: 'Yes, you can cancel any time. The site stays live until the end of the billing period.'
      },
      {
        q: 'Is there a refund policy?',
        a: 'I offer a full refund before any custom work begins. Once building starts, the setup fee is non-refundable.'
      }
    ]
  },
  {
    title: 'Features & Flexibility',
    items: [
      {
        q: 'Can I update the site later?',
        a: 'Yes, your monthly plan includes unlimited text or image changes. Layout changes can be quoted separately.'
      },
      {
        q: 'Can I get emails from my website?',
        a: 'Yes, you can use a contact form or set up a branded email like info@yourdomain.com.'
      },
      {
        q: 'Will my site show up on Google?',
        a: 'Yes, all sites are SEO-ready and submitted to Google Search Console.'
      },
      {
        q: 'What if I want more pages or features later?',
        a: 'Totally fine, I can quote for additional work or upgrades whenever you need them.'
      }
    ]
  },
  {
    title: 'General Questions',
    items: [
      {
        q: 'Why not just use Instagram or Facebook?',
        a: 'Social media is useful, but a standalone site builds trust and lets customers find info quickly with no distractions.'
      },
      {
        q: 'Why a microsite instead of a full website?',
        a: 'Most small businesses don’t need 10 pages and a blog. Our one-pagers are fast, simple, and mobile-friendly.'
      },
      {
        q: 'I’m not sure where to start. Can I talk to someone?',
        a: 'Yes, just send a message and I’ll walk you through it. No pressure.'
      }
    ]
  }
];

export default function FAQ() {
  const [open, setOpen] = useState<string | null>(null);

  const toggle = (id: string) => {
    setOpen(open === id ? null : id);
  };

  return (
    <section className="max-w-2xl mx-auto mb-24 px-4">
      <h2 className="text-3xl font-bold mb-10 text-white">Frequently Asked Questions</h2>
      <div className="space-y-10">
        {faqSections.map((section) => (
          <div key={section.title}>
            <h3 className="text-2xl font-semibold text-white mb-4">{section.title}</h3>
            <div className="divide-y divide-white/10">
              {section.items.map(({ q, a }, index) => {
                const id = `${section.title}-${index}`;
                const isOpen = open === id;
                return (
                  <div
                    key={id}
                    className="py-4 cursor-pointer"
                    onClick={() => toggle(id)}
                  >
                    <div className="flex justify-between items-center">
                      <h4 className="text-xl font-medium text-white/90">{q}</h4>
                      <FaChevronDown
                        className={`w-4 h-4 text-white/50 transition-transform duration-200 ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </div>
                    <AnimatePresence>
                      {isOpen && (
                        <motion.p
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          transition={{ duration: 0.15, ease: 'easeOut' }}
                          className="mt-2 text-white/70 leading-relaxed overflow-hidden"
                        >
                          {a}
                        </motion.p>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
