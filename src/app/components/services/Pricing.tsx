'use client';

import { useState } from 'react';

export default function Pricing() {
  const baseSetup = 250;
  const baseAnnual = 120; 
  
  const options = [
    {
      label: 'Business Email Setup',
      setup: 100,
      annual: 120,
      description: 'Two custom @yourdomain email addresses with 5GB of storage.',
    },
    {
      label: 'Instagram Feed Embed',
      setup: 20,
      annual: 10,
      description: 'Show your latest Instagram posts directly on the site.',
    },
    {
      label: 'Google Reviews Widget',
      setup: 20,
      annual: 10,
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

  const totalAnnual =
    baseAnnual +
    options
      .filter((o) => selected.includes(o.label))
      .reduce((sum, o) => sum + o.annual, 0);

  return (
    <section className="max-w-3xl mx-auto mb-16 px-4">
      <h2 className="text-3xl font-bold mb-8 text-white">Pricing</h2>

      <div className="text-white/90 mb-6 text-base space-y-2">
      <p>
          <span className="font-bold text-white text-lg">€250</span> one-time setup
          <span className="text-white/60 text-sm"> (~£220 / $300)</span><br />
          <span className="text-white/70">
            Covers your website build, hosting setup, security, SEO and 12 months of support.<br />
            <span className="text-white/50 text-sm">
              Domain registration is extra, typically €10 - €20 depending on the name you choose.
            </span>
          </span>
        </p>

        <p>
          <span className="font-bold text-white text-lg">€120</span> annual renewal fee
          <span className="text-white/60 text-sm"> (~£105 / $140)</span><br />
          <span className="text-white/70">
            Covers ongoing hosting, security updates and unlimited support.<br />
            <span className="text-white/50 text-sm">
              Domain renewal is also extra, usually €10 - €20/year.
            </span>
          </span>
        </p>
      </div>

      <p className="text-white/70 italic mb-4">Optional extras:</p>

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
                €{opt.setup} now
                {opt.annual > 0 && ` + €${opt.annual}/year`}
              </p>
            </div>
          );
        })}
      </div>

      <div className="my-12 text-white flex flex-col sm:flex-row items-center justify-center gap-10">
        <div className="text-center">
          <p className="text-lg text-white/70">Total Setup</p>
          <p className="text-4xl font-bold">€{totalSetup}</p>
        </div>
        <div className="text-center relative">
          <p className="text-lg text-white/70">Annual Renewal</p>
          <p className="text-4xl font-bold">€{totalAnnual}</p>
        </div>
      </div>

      <details className="mt-8 border border-white/10 rounded-lg p-4 text-white/90 text-base leading-relaxed">
        <summary className="cursor-pointer text-white font-semibold text-lg hover:underline">
          What do I get for the setup fee?
        </summary>

        <div className="mt-4 space-y-6">
          <p>
            Everything needed to launch a fast, secure, professional website:
          </p>

          <ul className="space-y-4">
            <li>
              <h4 className="font-semibold text-white">Custom One-Page Website</h4>
              <p>Tailored layout, branding, and content - mobile-ready and conversion-focused.</p>
            </li>

            <li>
              <h4 className="font-semibold text-white">Domain Setup</h4>
              <p>Help choosing and connecting your domain (e.g. <em>yourbusiness.ie</em>).</p>
            </li>

            <li>
              <h4 className="font-semibold text-white">Premium Hosting</h4>
              <p>Fast, global hosting with SSL, daily backups and no maintenance needed.</p>
            </li>

            <li>
              <h4 className="font-semibold text-white">Built-In SEO</h4>
              <p>Google-friendly structure: meta tags, alt text, clean URLs and sitemaps.</p>
            </li>

            <li>
              <h4 className="font-semibold text-white">Content Integration</h4>
              <p>Business hours, services, map, socials, photos - all added for you.</p>
            </li>

            <li>
              <h4 className="font-semibold text-white">Security & Updates</h4>
              <p>Built on Next.js, Tailwind, Vercel - kept up-to-date, fast and secure.</p>
            </li>

            <li>
              <h4 className="font-semibold text-white">12 Months of Support</h4>
              <p>Unlimited small changes - swap photos, update hours, tweak text anytime.</p>
            </li>
          </ul>
        </div>
      </details>

      <details className="mt-8 border border-white/10 rounded-lg p-4 text-white/90 text-base leading-relaxed">
        <summary className="cursor-pointer text-white font-semibold text-lg hover:underline">
          Why is there an annual fee?
        </summary>
        <div className="mt-4 space-y-4">
          <p>
            Websites have real-world running costs. Your annual fee covers everything needed to keep your site online, up-to-date, and working smoothly:
          </p>

          <div className="space-y-4">
            <div>
              <h4 className="font-semibold text-white">Hosting</h4>
              <p>Upkeep of our servers to keep your site online 24/7.</p>
            </div>
            <div>
              <h4 className="font-semibold text-white">Ongoing Support</h4>
              <p>Need to swap out a photo, update hours or change prices? Covered.</p>
            </div>
            <div>
              <h4 className="font-semibold text-white">Security & Updates</h4>
              <p>Outdated websites are vulnerable. We regularly update your site's software and infrastructure to keep it secure, fast and compatible with modern devices</p>
            </div>
            <div>
              <h4 className="font-semibold text-white">Email Setup</h4>
              <p>If you've chosen a custom email (like <em>hello@yourbusiness.ie</em>), your annual fee helps cover the ongoing email service and any needed maintenance.</p>
            </div>
            <div>
              <h4 className="font-semibold text-white">Social Widgets</h4>
              <p>Features like your Instagram feed or Google Reviews are powered by third-party tools - these carry small annual costs that we manage for you.</p>
            </div>
          </div>
        </div>
      </details>
    </section>
  );
}
