import { FaRocket, FaCogs, FaSearch, FaPuzzlePiece } from 'react-icons/fa';

export default function WhatYouGet() {
  const features = [
    {
      text: 'A custom one-page website, fully designed and mobile ready',
      icon: <FaRocket className="w-5 h-5 text-purple-300 group-hover:rotate-12 transition-transform duration-300" />,
    },
    {
      text: 'Your domain, hosting and setup all handled for you',
      icon: <FaCogs className="w-5 h-5 text-purple-300 group-hover:rotate-12 transition-transform duration-300" />,
    },
    {
      text: 'SEO built in so people find you on Google',
      icon: <FaSearch className="w-5 h-5 text-purple-300 group-hover:rotate-12 transition-transform duration-300" />,
    },
    {
      text: 'Optional extras like social feeds, maps and email addresses',
      icon: <FaPuzzlePiece className="w-5 h-5 text-purple-300 group-hover:rotate-12 transition-transform duration-300" />,
    },
  ];

  return (
    <section className="max-w-2xl mx-auto mt-16 px-4">
      <h2 className="text-3xl font-bold mb-3 text-white mb-8">What You Get</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
        {features.map(({ text, icon }, idx) => (
          <div
            key={idx}
            className="group flex items-start gap-3 bg-white/5 border border-white/10 rounded p-4 sm:p-5 backdrop-blur-md 
              hover:shadow-[0_0_18px_rgba(167,139,250,0.25)] hover:border-purple-400/30 
              active:scale-[0.98] active:bg-purple-300/5 active:border-purple-400/30 
              transition-all duration-200 ease-out cursor-pointer">
            <div className="mt-1">{icon}</div>
            <span className="text-white/90 text-sm sm:text-base leading-snug font-medium">
              {text}
            </span>
          </div>
        ))}
      </div>

      <div className="border-t border-white/10 mt-20"></div>
    </section>
  );
}
