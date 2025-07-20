import { FaWhatsapp } from 'react-icons/fa';

export default function HowItWorks() {
  const steps = [
    {
      title: 'Reach out and say hello',
      description:
        "Send a message or click below to get started. We'll have a quick chat or Zoom call to understand what kind of site you need.",
    },
    {
      title: 'We make a plan',
      description:
        "I'll ask about your business, the pages or features you'd like (contact form, booking, reviews, etc.), and get a feel for your style.",
    },
    {
      title: 'I start building',
      description:
        "Once you're ready, you'll pay a flat design fee and I’ll get to work. You’ll get a custom-built one-pager tailored to your brand.",
    },
    {
      title: 'Review and refine',
      description:
        "We’ll go back and forth with any edits you need until you're fully happy. You’ll get a live preview link to test everything out.",
    },
    {
      title: 'Go live',
      description:
        "Once approved, we’ll move your site live under your domain. Hosting is handled by me for a small monthly fee - no hassle on your end.",
    },
  ];
  
  return (
    <section className="max-w-2xl mx-auto mt-16 mb-16 px-4">
      <h2 className="text-3xl font-bold mb-8 text-white">How it works</h2>

      <div className="space-y-8 text-white/90">
        {steps.map((step, idx) => (
          <div key={idx} className="flex items-start space-x-4">
            <div>
              <h3 className="text-base sm:text-lg font-semibold mb-1 text-white">{step.title}</h3>
              <p className="text-sm sm:text-base leading-snug">{step.description}</p>
            </div>
          </div>
        ))}
      </div>

      <a
        href="https://wa.me/353864044596"
        target="_blank"
        rel="noopener noreferrer"
        className="w-full flex justify-center items-center gap-2 mt-12 px-6 py-3 
                  rounded-lg text-sm sm:text-base font-bold text-white 
                  bg-white/5 border border-white/10
                  hover:border-[#a78bfa]/30 hover:bg-[#a78bfa]/10
                  transition-all duration-200 ease-in-out
                  shadow-sm focus:outline-none focus:ring-2 focus:ring-[#a78bfa] focus:ring-offset-2"
      >
        <FaWhatsapp className="w-4 h-4 text-green-400" />
        Message me on WhatsApp
      </a>

      <div className="border-t border-white/10 mt-16"></div>
    </section>
  );
}
