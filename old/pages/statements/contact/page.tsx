// app/contact/page.tsx
import Header from "../../../components/statements/Header";

export default function ContactPage() {
  return (
    <div className="flex flex-col h-svh overflow-hidden">
      <div className="shrink-0">
        <Header />
      </div>

      <main className="flex-1 grid place-items-center px-6">
        <div className="text-center space-y-4">
          <p className="text-neutral-300 text-3xl sm:text-5xl md:text-6xl">
            <a href="mailto:mail@jake.ie" className="underline hover:text-neutral-100">
              mail@jake.ie
            </a>
          </p>

          <p className="text-neutral-400 text-sm sm:text-base max-w-xl mx-auto">
            If you are an Irish bank and want amazing data analytics on your website, my fee is <span className="font-semibold">€500,000</span>. 
            Please get in touch via email above.
          </p>
        </div>
      </main>
    </div>
  );
}
