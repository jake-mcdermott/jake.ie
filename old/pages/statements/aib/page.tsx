import AIBVisualiser from "@/components/statements/AIBVisualiser";
import Header from "@/components/statements/Header";
import Footer from "@/components/statements/Footer";
import { ShieldCheck } from "lucide-react";

export const metadata = {
  title: "Irish Bank CSV Visualiser — AIB",
  description:
    "Upload your AIB CSV export to see your balances, trends, and transactions visualised.",
};

export default function AIBPage() {
  return (
    <div className="min-h-screen flex flex-col bg-neutral-950">
      <Header />

      <main className="relative mx-auto w-full max-w-6xl flex-1 px-6 py-10">
        {/* Backdrop accents */}
        <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
          <div className="absolute right-[-10%] top-[-15%] h-[360px] w-[360px] rounded-full blur-3xl opacity-[0.15] bg-gradient-to-br from-blue-500/30 to-indigo-500/20" />
          <div className="absolute left-[-12%] bottom-[-12%] h-[300px] w-[300px] rounded-full blur-3xl opacity-[0.12] bg-gradient-to-tr from-emerald-500/25 to-cyan-500/20" />
        </div>

        <header className="mb-8">
            <div className="flex flex-col md:flex-row md:items-center gap-6">
                {/* Brand block */}
                <div className="flex items-center gap-6">
                <img
                    src="/banks/aib-logo.png"
                    alt="AIB Logo"
                    className="h-20 w-auto md:h-24 shrink-0"
                />
                <div className="flex flex-col justify-center">
                    <h1 className="text-3xl md:text-4xl font-semibold tracking-tight text-neutral-100 leading-tight">
                    AIB Statement Insights
                    </h1>
                    <p className="mt-2 max-w-3xl text-base md:text-lg text-neutral-300">
                    Upload your AIB CSV statement to instantly see your balance trends, monthly flows 
                    and full transaction history — processed securely in your browser.
                    </p>
                </div>
                </div>
            </div>
        </header>

        {/* Privacy notice */}
        <section className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-5 flex gap-3 mb-6">
          <div className="flex-shrink-0">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-400">
              <ShieldCheck className="h-4 w-4" />
            </span>
          </div>
          <div>
            <h3 className="text-sm font-semibold text-emerald-300">Private by design</h3>
            <p className="mt-1 text-sm text-neutral-300">
              Your statements never leave your device. All processing happens locally in your browser —
              nothing is stored or sent anywhere. Remove the file or refresh the page to clear the view.
            </p>
          </div>
        </section>

        {/* Visualiser */}
        <section className="mb-8">
          <AIBVisualiser />
        </section>

        {/* Instructions */}
        <section className="mb-12 rounded-xl border border-white/10 bg-neutral-900/40 p-6 backdrop-blur-sm">
          <h2 className="text-xl font-semibold text-neutral-100 mb-4">How to export data from AIB</h2>
          <ol className="list-decimal pl-5 text-neutral-300 space-y-1">
            <li>Log into AIB Internet Banking on desktop.</li>
            <li>Open the account you want to export.</li>
            <li>Choose <span className="font-medium text-neutral-100">“Download Transactions”</span>.</li>
            <li>Select a date range and format <span className="font-medium text-neutral-100">CSV</span>.</li>
            <li>Download and upload the file below.</li>
          </ol>

          <details className="mt-5 rounded-lg border border-neutral-800 bg-neutral-900/50 p-4 text-sm text-neutral-300">
            <summary className="cursor-pointer text-neutral-200">Expected columns</summary>
            <div className="mt-3 grid grid-cols-2 gap-x-6 gap-y-1">
              <div>Posted Account</div>
              <div>Posted Transactions Date (DD/MM/YYYY)</div>
              <div>Description1 / 2 / 3</div>
              <div>Debit Amount</div>
              <div>Credit Amount</div>
              <div>Balance</div>
              <div>Posted Currency</div>
              <div>Transaction Type</div>
            </div>
            <p className="mt-3 text-neutral-400">
              Don't worry about spaces or tabs — uploader auto-detects CSV/TSV and cleans numbers like
              <code className="mx-1 rounded bg-neutral-800 px-1">6,431.32</code>.
            </p>
          </details>
        </section>
      </main>

      <Footer />
    </div>
  );
}
