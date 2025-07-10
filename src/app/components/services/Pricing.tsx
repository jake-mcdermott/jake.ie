'use client';

import { useState } from 'react';

export default function Pricing() {
  const baseSetup = 300;
  const baseMonthly = 25;

  const options = [
    { label: 'Business Email Setup', setup: 20, monthly: 5 },
    { label: 'Booking System Integration', setup: 50, monthly: 10 },
    { label: 'Google Reviews Widget', setup: 15, monthly: 5 },
    { label: 'Embedded Contact Form', setup: 30, monthly: 5 },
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
    <section className="max-w-xl mx-auto mb-16 px-4">
      <h2 className="text-2xl font-semibold mb-4">Pricing</h2>

      <p className="text-white/80 mb-6 text-sm sm:text-base">
        Base price is{' '}
        <span className="font-bold text-white">€300</span> setup +{' '}
        <span className="font-bold text-white">€25/month</span>
        <span className="text-white/50">
          {' '}
          (approx £170 / $215 setup, £21 / $27 per month)
        </span>
      </p>

      <p className="text-white/60 mb-6 text-sm sm:text-base italic">
        You can choose optional extras below to suit your needs:
      </p>

      <div className="space-y-4 mb-8">
        {options.map((opt) => {
          const isSelected = selected.includes(opt.label);
          return (
            <label
              key={opt.label}
              className={`flex items-start sm:items-center gap-3 cursor-pointer transition rounded px-4 py-3
                ${isSelected ? 'bg-blue-600 text-white' : 'bg-white/5 hover:bg-white/10 text-white/90'}
              `}
            >
              <input
                type="checkbox"
                checked={isSelected}
                onChange={() => toggleOption(opt.label)}
                className="mt-1 sm:mt-0 accent-white scale-125"
              />
              <div>
                <p className="text-sm sm:text-base font-medium">{opt.label}</p>
                <p className="text-white/60 text-sm">
                  €{opt.setup} setup + €{opt.monthly}/mo
                </p>
              </div>
            </label>
          );
        })}
      </div>

      <div className="text-white border-t border-white/10 pt-6 text-lg space-y-2 text-center">
        <p>
          <span className="font-bold text-4xl">€{totalSetup}</span>{' '}
          one-time setup fee
        </p>
        <p>
          <span className="font-bold text-4xl">€{totalMonthly}/month</span>{' '}
          for hosting & support
        </p>
      </div>
    </section>
  );
}
