// app/about/page.tsx
import Header from "../../../components/statements/Header";
import Footer from "../../../components/statements/Footer";

export const metadata = {
  title: "About • Bank Statement Insights",
  description: "What jake.ie/statements is and why I built it.",
};

export default function AboutPage() {
  return (
    <>
      <Header />

      <main className="max-w-4xl mx-auto px-6 py-12">
        {/* Hero */}
        <section className="mb-6">
          <h1 className="text-xl md:text-4xl font-semibold text-white mb-3">About the project</h1>
          <p className="text-neutral-300 leading-7">
            Irish bank tech is terrible. jake.ie/statements turns raw bank CSVs into clear insights: monthly income/outgo,
            category breakdowns, recurring payments, balances and exportable data. Everything
            runs in your browser—fast, private and simple.
          </p>
        </section>

        <section className="mb-6">
          <h1 className="text-xl md:text-4xl font-semibold text-white mb-3">About the dev</h1>
          <p className="text-neutral-300 leading-7">
            As you may have guessed, my name is Jake. I'm a Dublin based software engineer.
            I got frustrated with AIB's interface so I made this. If you like the project let me know, keeps me going.
          </p>
          <a
                href="https://jake.ie"
                target="_blank"
                rel="noopener noreferrer"
                className="underline underline-offset-4 hover:text-neutral-100"
            >
                See more of my stuff on jake.ie.
            </a>
        </section>

        <div className="grid gap-6 mb-10">
          {/* Key features */}
          <section>
            <h2 className="text-xl text-white mb-2">Key features</h2>
            <ul className="list-disc pl-5 text-neutral-300 space-y-2">
              <li>Client-side CSV parsing (no uploads).</li>
              <li>Filters by date range and search query.</li>
              <li>Charts: income vs. outgo, category donut, balance trend.</li>
              <li>Recurring payment detection.</li>
            </ul>
          </section>

          {/* Tech */}
          <section>
            <h2 className="text-xl text-white mb-2">Tech</h2>
            <p className="text-neutral-300">
              Built with Next.js, React, Tailwind CSS and Chart.js.
            </p>
          </section>

          {/* Contact */}
          <section>
            <h2 className="text-xl text-white mb-2">Contact</h2>
            <p className="text-neutral-300">
              Want to suggest a feature or report a bug?{" "}
              <a href="/statements/contact" className="underline hover:text-neutral-100">
                Get in touch
              </a>.
            </p>
          </section>
        </div>
      </main>

      <Footer />
    </>
  );
}
