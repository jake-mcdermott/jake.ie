import Link from "next/link";
import Image from "next/image";
import Header from "../../components/statements/Header";
import Footer from "../../components/statements/Footer";
import { ChevronRight, BarChart3, ArrowRightLeft, Table, Braces } from "lucide-react";

export const metadata = {
  title: "Irish Bank Statement Insights",
  description:
    "Upload your bank statement export (AIB, PTSB; BOI coming soon) to see balances, trends, and transactions visualised — all on-device.",
};

export default function StatementsLandingPage() {
  const banks = [
    { name: "AIB",             href: "/statements/aib",  logo: "/banks/aib-logo.png",  formats: "CSV",        disabled: false },
    { name: "Permanent TSB",   href: "/statements/ptsb", logo: "/banks/ptsb-logo.png", formats: "XLSX / ODS", disabled: false },
    { name: "Bank of Ireland", href: "/statements/boi",  logo: "/banks/boi-logo.png",  formats: "CSV / XLS",  disabled: true  },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-neutral-950">
      <Header />

      <main className="relative mx-auto w-full max-w-6xl flex-1 px-6 overflow-hidden">
        {/* Backdrop accents */}
        <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
          <div className="absolute right-[-10%] top-[-15%] h-[360px] w-[360px] rounded-full blur-3xl opacity-[0.18] bg-gradient-to-br from-blue-500/30 to-indigo-500/20" />
          <div className="absolute left-[-12%] bottom-[-12%] h-[300px] w-[300px] rounded-full blur-3xl opacity-[0.12] bg-gradient-to-tr from-emerald-500/25 to-cyan-500/20" />
        </div>

        {/* Hero */}
        <header className="my-10">
          <h1 className="mt-4 text-4xl md:text-5xl font-semibold tracking-tight text-neutral-100">
            See your money clearly.
          </h1>
          <p className="mt-3 max-w-3xl text-lg text-neutral-300">
            Upload your bank statement export to instantly see your balance trends, monthly flows
            and full transaction history — processed securely in your browser, never uploaded.
          </p>
        </header>

        {/* Privacy Highlight */}
        <section className="mb-12">
          <div className="flex items-start gap-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4">
            <span className="mt-0.5 inline-flex h-6 w-6 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-400">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6l4 2" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10z" />
              </svg>
            </span>
            <div>
              <h3 className="text-sm font-semibold text-emerald-300">Private by design</h3>
              <p className="mt-1 text-sm text-neutral-300">
                Your statements never leave your device. All processing happens locally in your browser —
                nothing is stored or sent anywhere.
              </p>
            </div>
          </div>
        </section>

        {/* Bank selector */}
        <section aria-label="Choose your bank" className="mb-12">
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {banks.map((bank) => {
              const CardInner = (
                <div
                  className={[
                    "group relative overflow-hidden rounded-2xl backdrop-blur-sm",
                    "bg-gradient-to-br from-neutral-900/70 to-neutral-900/50",
                    "ring-1 ring-white/10 transition-all duration-300",
                    bank.disabled
                      ? "opacity-60 grayscale cursor-not-allowed"
                      : "hover:-translate-y-0.5 hover:shadow-lg hover:ring-white/20",
                  ].join(" ")}
                >
                  {/* sheen */}
                  <span
                    aria-hidden
                    className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition
                               bg-gradient-to-tr from-white/[0.06] via-transparent to-white/[0.02]"
                  />
                  {/* Coming soon ribbon */}
                  {bank.disabled && (
                    <span className="absolute right-2 top-2 z-10 rounded-full bg-neutral-800/80 px-2 py-0.5 text-[10px] font-medium text-neutral-200 ring-1 ring-white/10">
                      Coming soon
                    </span>
                  )}

                  <div className="relative p-5">
                    <div className="flex items-center gap-3">
                      {/* logo chip */}
                      <span className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-white/95 shadow-sm ring-1 ring-black/5">
                        <Image
                          src={bank.logo}
                          alt={`${bank.name} logo`}
                          width={28}
                          height={28}
                          className="object-contain"
                        />
                      </span>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <h2 className="truncate text-base font-semibold text-neutral-100">{bank.name}</h2>
                          <span className="text-[10px] leading-4 rounded px-1.5 py-0.5 ring-1 ring-white/15 text-neutral-300">
                            {bank.formats}
                          </span>
                        </div>
                      </div>

                      {/* arrow */}
                      <ChevronRight
                        className={[
                          "ml-2 h-4 w-4 text-neutral-400 transition-transform",
                          bank.disabled ? "" : "group-hover:translate-x-1",
                        ].join(" ")}
                      />
                    </div>

                    {/* minimalist action line */}
                    <div
                      className={[
                        "mt-4 text-sm font-medium",
                        bank.disabled ? "text-neutral-400" : "text-blue-400/90 group-hover:text-blue-300",
                      ].join(" ")}
                    >
                      {bank.disabled ? "Working on it..." : "Upload & visualise →"}
                    </div>
                  </div>
                </div>
              );

              return bank.disabled ? (
                <div key={bank.name} aria-disabled className="relative">{CardInner}</div>
              ) : (
                <Link key={bank.name} href={bank.href} className="relative">
                  {CardInner}
                </Link>
              );
            })}
          </div>
        </section>

        {/* Demo notice */}
        <section className="mb-10">
          <div className="flex items-center justify-between rounded-xl border border-white/10 bg-neutral-900/60 p-4">
            <div>
              <h3 className="text-xl font-semibold text-neutral-200">Try the demo</h3>
              <p className="text-sm text-neutral-400">
                Explore jake.ie/statements with sample data — no upload needed.
              </p>
            </div>
            <a
              href="/statements/demo"
              className="inline-flex items-center gap-2 rounded-lg bg-neutral-200 px-3 py-1.5 text-sm font-medium text-black hover:bg-white transition"
            >
              Demo →
            </a>
          </div>
        </section>

        {/* What you get */}
        <section className="mb-14">
          <h3 className="text-xl font-semibold text-neutral-100 mb-6">Features</h3>

          <div className="space-y-4">
            <div className="flex items-start gap-4">
              <BarChart3 className="mt-1 h-5 w-5 text-blue-300" />
              <div>
                <h4 className="text-neutral-100 font-medium">Balance over time</h4>
                <p className="text-neutral-400 text-sm mt-1">
                  A clean, interactive chart showing your running balance with precise hover details.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <ArrowRightLeft className="mt-1 h-5 w-5 text-emerald-300" />
              <div>
                <h4 className="text-neutral-100 font-medium">Monthly breakdowns</h4>
                <p className="text-neutral-400 text-sm mt-1">
                  Clear income vs outgoings, net flow each month, and quick comparisons over time.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <Table className="mt-1 h-5 w-5 text-indigo-300" />
              <div>
                <h4 className="text-neutral-100 font-medium">Full transaction table</h4>
                <p className="text-neutral-400 text-sm mt-1">
                  Searchable, sortable list with debit/credit highlighting for quick scanning.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <Braces className="mt-1 h-5 w-5 text-yellow-300" />
              <div>
                <h4 className="text-neutral-100 font-medium">Convert to JSON</h4>
                <p className="text-neutral-400 text-sm mt-1">
                  Instantly transform your statement into clean, structured JSON for use in apps, scripts, or APIs.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
