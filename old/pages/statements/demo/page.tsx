import Header from "@/components/statements/Header";
import Footer from "@/components/statements/Footer";
import AIBDemoVisualiser from "@/components/statements/DemoVisualiser";

export const metadata = {
  title: "Statement Insights — Demo",
  description:
    "Try jake.ie/statements with sample data. All processing happens in your browser.",
};

export default function AIBDemoPage() {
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
          <h1 className="text-3xl md:text-4xl font-semibold tracking-tight text-neutral-100 leading-tight">
            jake.ie/statements — Demo
          </h1>
          <p className="mt-2 max-w-3xl text-base md:text-lg text-neutral-300">
            Explore the charts and tools using a realistic sample CSV. No data is uploaded or stored.
          </p>
        </header>

        <AIBDemoVisualiser />
      </main>
      <Footer />
    </div>
  );
}
