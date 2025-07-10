// components/services/ContactForm.tsx
export default function ContactForm() {
  return (
    <section className="max-w-xl mx-auto mb-16">
      <h2 className="text-2xl font-semibold mb-4">Interested?</h2>
      <p className="text-white/70 mb-6">
        Whether you know exactly what you need or you're just exploring, feel free to reach out. I'm happy to answer questions.
      </p>
      <form
        action="https://formspree.io/f/your-form-id"
        method="POST"
        className="space-y-4 text-left"
      >
        <input
          type="text"
          name="name"
          required
          placeholder="Your name"
          className="w-full px-4 py-3 rounded bg-white text-black placeholder-gray-500"
        />
        <input
          type="email"
          name="email"
          required
          placeholder="Your email"
          className="w-full px-4 py-3 rounded bg-white text-black placeholder-gray-500"
        />
        <textarea
          name="message"
          required
          rows={5}
          placeholder="Your message"
          className="w-full px-4 py-3 rounded bg-white text-black placeholder-gray-500"
        ></textarea>
        <button
          type="submit"
          className="w-full py-3 px-6 text-white font-semibold rounded shadow-[0_15px_30px_-5px_rgba(151,65,252,0.3)] bg-[linear-gradient(144deg,#AF40FF,#5B42F3_50%,#00DDEB)] transition duration-300 transform hover:scale-[1.03] hover:shadow-[0_20px_40px_-5px_rgba(151,65,252,0.4)] cursor-pointer"
        >
          Send Message
        </button>
      </form>
    </section>
  );
}
