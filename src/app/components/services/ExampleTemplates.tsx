import Link from 'next/link';

export default function ExampleTemplates() {
  const types = [
    { label: 'Plumber', href: '/examples/plumber' },
    { label: 'Personal Trainer', href: '/examples/personal-trainer' },
    { label: 'Mechanic', href: '/examples/mechanic' },
    { label: 'Cafe', href: '/examples/cafe' },
    { label: 'Martial Arts Gym', href: '/examples/martial-arts-gym' },
    { label: 'Car Detailer', href: '/examples/car-detailer' },
  ];

  return (
    <section className="max-w-xl mx-auto mb-16">
      <h2 className="text-2xl font-semibold mb-4">Example Templates</h2>
      <div className="grid grid-cols-2 gap-4">
        {types.map(({ label, href }) => (
          <Link
            key={label}
            href={href}
            className="border border-white/10 rounded px-4 py-3 text-center hover:border-white transition cursor-pointer text-white/80 hover:text-white"
          >
            {label}
          </Link>
        ))}
      </div>
    </section>
  );
}