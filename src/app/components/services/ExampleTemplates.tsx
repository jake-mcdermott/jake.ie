import Link from 'next/link';

const templates = [
  /*{
    label: 'Torque Garage',
    href: '/examples/mechanic',
    shape: 'rounded-sm',
    className: `
      bg-zinc-950 border border-yellow-700 text-yellow-400
      font-mono uppercase tracking-widest
      shadow-[inset_0_0_0.5px_rgba(255,255,255,0.05),0_0_0_2px_rgba(255,255,255,0.02)]
      hover:bg-zinc-900 hover:border-yellow-600
    `,
    font: 'font-mono',
    description: 'Map, phone, booking & reviews.',
    descriptionColor: 'text-yellow-400',
  },*/
  {
    label: 'Cosy Cup Cafe',
    href: '/examples/cafe',
    shape: 'rounded-[16px]',
    className: `
      bg-yellow-600 text-white
      border-4 border-orange-50 italic font-cartoon
      shadow-[4px_4px_0_#000] 
      hover:shadow-[6px_6px_0_#000] 
      hover:bg-yellow-700
      px-6 py-5
      transition-all duration-300 ease-out
    `,
    font: 'font-cartoon',
    description: 'Menu, Insta feed, contact page.',
    descriptionColor: 'text-white',
  },
  {
    label: 'Yoga Flow Studio',
    href: '/examples/yoga-studio',
    shape: 'rounded-2xl',
    className: `
      bg-[#e9f7ec] text-zinc-800
      border border-[#d4a373] font-bold transition duration-200
      hover:bg-[#d8f0e0] hover:text-green-900 hover:border-black hover:shadow-md
    `,
    font: 'font-yoga',
    description: 'Class list, booking & about.',
    descriptionColor: 'text-[#4b6043]',
  },
  {
    label: 'FlowPro Plumbing',
    href: '/examples/plumber',
    shape: 'rounded-md',
    className: `
      bg-blue-900 text-white
      border-2 border-blue-500 font-plumber
      font-semibold uppercase tracking-wider
      shadow-[0_2px_6px_rgba(0,0,0,0.2)]
      hover:shadow-[0_4px_10px_rgba(0,0,0,0.3)] hover:border-blue-400
    `,
    font: 'font-plumber',
    description: 'Quick contact, services list & reviews.',
    descriptionColor: 'text-white/90',
  },
  {
    label: 'Peak Personal Training',
    href: '/examples/personal-trainer',
    shape: 'rounded-xl',
    className: `
      bg-[#111] text-pink-400
      border-2 border-pink-500
      uppercase tracking-widest
      font-bold 
      shadow-[0_0_0_2px_rgba(236,72,153,0.3),0_4px_12px_rgba(236,72,153,0.1)]
      hover:bg-[#1a1a1a] hover:text-pink-300 hover:border-pink-400
      hover:shadow-[0_0_0_2px_rgba(236,72,153,0.4),0_6px_16px_rgba(236,72,153,0.2)]
    `,
    font: 'font-extrabold',
    description: 'Timetable, packages & transformations.',
    descriptionColor: 'text-pink-300',
  },
  {
    label: 'Iron Temple BJJ',
    href: '/examples/martial-arts-gym',
    shape: 'rounded-sm',
    className: `
      bg-red-700 text-white border-4 border-white
      flex-row gap-3 items-center justify-start pl-4
      font-japanese font-extrabold text-xl tracking-widest uppercase
      shadow-[inset_0_0_0.5px_rgba(0,0,0,0.2)]
      hover:bg-red-800 hover:shadow-[0_0_12px_rgba(255,255,255,0.2)]
    `,
    font: 'font-japanese', // Load a Japanese-style font via Tailwind or import
    description: 'Timetable, photos & info.',
    descriptionColor: 'text-white/90',
  },
  {
    label: "John's Driving School",
    href: '/examples/driving-instructor',
    shape: 'rounded-lg',
    className: `
      bg-gray-100 text-indigo-900
      border border-indigo-200 font-fjalla
      shadow-[0_4px_12px_rgba(0,0,0,0.05)]
      hover:bg-white hover:shadow-[0_6px_16px_rgba(0,0,0,0.08)] hover:border-indigo-400
    `,
    font: 'font-fjalla font-semibold',
    description: 'Contact, lessons, pick-up points & reviews.',
    descriptionColor: 'text-indigo-700',
  }
      ];

export default function ExampleTemplates() {
  return (
    <section className="max-w-5xl mx-auto mt-16 mb-16 px-4">
      <h2 className="text-3xl font-bold mb-10 text-white text-center">Check out some example sites</h2>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {templates.map(({ label, href, className, description, shape, font, descriptionColor }) => (
          <Link
            key={label}
            href={href}
            className={`
              flex flex-col justify-center items-center text-center
              px-4 py-6 transition-all duration-300 transform
              h-40 sm:h-44 ${shape} ${className}
            `}
          >
            <div className={`text-3xl mb-0.5 ${font}`}>
              {label}
            </div>
            <div className={`text-xs sm:text-sm ${descriptionColor}`}>
              {description}
            </div>
          </Link>
        ))}
      </div>

      <div className="border-t border-white/10 mt-16"></div>
    </section>
  );
}
