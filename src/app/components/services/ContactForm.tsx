import { FaWhatsapp, FaEnvelope, FaInstagram, FaLinkedin } from 'react-icons/fa';

export default function ContactForm() {
  return (
    <section className="max-w-2xl mx-auto mb-24 px-4">
      <h2 className="text-3xl font-bold mb-8 text-white">Interested?</h2>
      <p className="text-white/70 text-base mb-8">
        Whether you know exactly what you need or you're just exploring, feel free to reach out. I'm happy to answer any questions.
      </p>

      <div className="space-y-3">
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
          href="mailto:hello@jake.ie"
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
          href="https://instagram.com/jake.ie"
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
          href="https://www.linkedin.com/in/jakemcdermott" // ← Replace with your actual LinkedIn URL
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
    </section>
  );
}
