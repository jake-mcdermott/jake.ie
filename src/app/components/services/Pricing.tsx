'use client';

import { useState } from 'react';

export default function Pricing() {
  const baseSetup = 300;
  const baseMonthly = 25;

  const options = [
    {
      label: 'Business Email Setup',
      setup: 50,
      monthly: 5,
      description: 'Two custom @yourdomain email addresses with 5GB of storage.',
    },
    {
      label: 'Instagram Feed Embed',
      setup: 20,
      monthly: 2,
      description: 'Show your latest Instagram posts directly on the site.',
    },
    {
      label: 'Google Reviews Widget',
      setup: 20,
      monthly: 2,
      description: 'Display your best Google reviews to boost trust.',
    },
  ];

  const [selected, setSelected] = useState<string[]>([]);

  const toggleOption = (label: string) => {
    setSelected((prev) =>
      prev.includes(label) ? prev.filter((l) => l !== label) : [...prev, label]
    );
  };

  const totalSetup =
    baseSetup +
    options
      .filter((o) => selected.includes(o.label))
      .reduce((sum, o) => sum + o.setup, 0);

  const totalMonthly =
    baseMonthly +
    options
      .filter((o) => selected.includes(o.label))
      .reduce((sum, o) => sum + o.monthly, 0);

  return (
    <section className="max-w-3xl mx-auto mb-16 px-4">
      <h2 className="text-3xl font-bold mb-8 text-white">Pricing</h2>

      <p className="text-white/90 mb-4 text-base">
        <span className="font-semibold text-white">€300</span> setup +{' '}
        <span className="font-semibold text-white">€25/month</span>{' '}
        <span className="text-white/50 text-sm">
          (approx £170 / $215 setup, £21 / $27 per month)
        </span>
      </p>

      <p className="text-white/70 italic mb-4">Choose your optional extras:</p>

      <div className="grid sm:grid-cols-3 gap-4">
        {options.map((opt) => {
          const isSelected = selected.includes(opt.label);
          return (
            <div
              key={opt.label}
              onClick={() => toggleOption(opt.label)}
              className={`rounded-lg px-4 py-3 border text-sm transition-all cursor-pointer
              ${
                isSelected
                  ? 'bg-[#a78bfa]/20 border-[#c4b5fd] text-white ring-1 ring-inset ring-[#a78bfa]/30 shadow-[0_0_12px_rgba(167,139,250,0.3)] hover:shadow-[0_0_16px_rgba(167,139,250,0.5)]'
                  : 'bg-white/5 border-white/10 text-white/90 hover:border-[#a78bfa]/30 hover:bg-[#a78bfa]/10 hover:shadow-[0_0_8px_rgba(167,139,250,0.2)]'
              }`}
            >
              <h3 className="font-semibold mb-1">{opt.label}</h3>
              <p className="text-white/70">{opt.description}</p>
              <p className="text-white/50 mt-2">
                €{opt.setup} setup
                {opt.monthly > 0 && ` + €${opt.monthly}/mo`}
              </p>
            </div>
          );
        })}
      </div>

      <div className="my-12 pt-6 text-white flex flex-col sm:flex-row items-center justify-center gap-10">
        <div className="text-center">
          <p className="text-lg text-white/70">Total One-Time Setup</p>
          <p className="text-4xl font-bold">€{totalSetup}</p>
        </div>
        <div className="text-center">
          <p className="text-lg text-white/70">Monthly Hosting & Support</p>
          <p className="text-4xl font-bold">€{totalMonthly}/month</p>
        </div>
      </div>

      <details className="mt-8 border border-white/10 rounded-lg p-4 text-white/90 text-base leading-relaxed">
        <summary className="cursor-pointer text-white font-semibold text-lg hover:underline">
          Why is there a monthly fee?
        </summary>
        <div className="mt-4 space-y-4">
          <p>
            Websites have real-world running costs. Your monthly fee helps cover these essentials :
          </p>

          <div className="space-y-4">
            <div>
              <h4 className="font-semibold text-white">Domain Name</h4>
              <p>This is your web address (like <em>mybusiness.ie</em>) and it needs to be renewed every year.</p>
            </div>

            <div>
              <h4 className="font-semibold text-white">Hosting</h4>
              <p>This is the cost of the servers that keep your website running quickly and reliably 24/7.</p>
            </div>

            <div>
              <h4 className="font-semibold text-white">Security Updates</h4>
              <p>Outdated websites become slow and vulnerable. We regularly update your site's software to keep it fast and secure - work that most builders leave to you.</p>
            </div>

            <div>
              <h4 className="font-semibold text-white">Email Setup</h4>
              <p>If you want a custom address like <em>info@yourbusiness.ie</em>, we handle setup and ongoing email service costs.</p>
            </div>

            <div>
              <h4 className="font-semibold text-white">Social Widgets</h4>
              <p>We integrate your Instagram feed, Google reviews, or other tools through a third-party provider - this adds a small ongoing cost.</p>
            </div>
          </div>

          <div>
            <h4 className="font-semibold text-white">Ongoing Support</h4>
            <p>
              We don't just launch your site and disappear. If you need small changes like text edits or photo swaps - we'll take care of them at no extra cost. Your monthly fee helps cover our time so you're never left stuck.
            </p>
          </div>

          <p>
            Most platforms charge monthly fees for these things - the difference is, we handle it all for you. No hidden charges. No DIY setup. Just peace of mind and support when you need it.
          </p>
        </div>
      </details>

      <div className="border-t border-white/10 mt-16"></div>
    </section>
  );
}
