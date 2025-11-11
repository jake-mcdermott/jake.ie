// app/privacy/page.tsx
import Header from "../../../components/statements/Header";
import Footer from "../../../components/statements/Footer";

export default function PrivacyPage() {
  const lastUpdated = "11 August 2025";
  return (
    <>
      <Header />
      <main className="max-w-5xl mx-auto px-6 py-8">
        <h1 className="text-3xl font-semibold text-white mb-4">Privacy Policy</h1>
        <p className="text-sm text-neutral-400 mb-8">Last updated: {lastUpdated}</p>

        <section className="space-y-6 text-neutral-300 leading-7">
          <p>
            jake.ie/statements is designed with privacy first. By
            default, your CSV files are parsed <span className="font-medium">locally in your browser</span>.
            We don't upload your statements to a server or store them on our end.
          </p>

          <div>
            <h2 className="text-xl text-white mb-2">What we process</h2>
            <ul className="list-disc pl-5 space-y-2">
              <li>Your uploaded CSV file(s), processed in-memory in your browser.</li>
              <li>Basic usage preferences (e.g. filters) which may be saved in local storage on your device.</li>
            </ul>
          </div>

          <div>
            <h2 className="text-xl text-white mb-2">What we do not do</h2>
            <ul className="list-disc pl-5 space-y-2">
              <li>No server-side storage of your transactions by default.</li>
              <li>No sale or sharing of your data with third parties.</li>
              <li>No tracking cookies for advertising.</li>
            </ul>
          </div>

          <div>
            <h2 className="text-xl text-white mb-2">Analytics</h2>
            <p>
              If we enable privacy-preserving analytics in the future, it will be
              aggregate and non-identifying (e.g. page views). We’ll update this
              page before any such change.
            </p>
          </div>

          <div>
            <h2 className="text-xl text-white mb-2">Data retention</h2>
            <p>
              Because your files are handled locally, retention is under your control.
              Clear your browser cache/local storage to remove preferences and any cached data.
            </p>
          </div>

          {/* NEW: Plain-English section */}
          <div className="rounded-lg border border-neutral-800 bg-neutral-900/40 p-4">
            <h2 className="text-lg text-white mb-2">In plain English: what “browser cache” means</h2>
            <p className="mb-3">
              When you use this tool, your bank CSV is handled by <em>your</em> device.
              We may save tiny bits of info like your date filters in your browser's
              “local storage” so things feel the same when you come back. That info lives
              only on this device and only in this browser.
            </p>
            <ul className="list-disc pl-5 space-y-2">
              <li><span className="font-medium">Your statement file isn't uploaded</span> to us. Close the tab, and it's gone from the page.</li>
              <li>Saved preferences (like filters) can remain until you clear your browser data.</li>
              <li>If you share a computer, someone using the <em>same browser profile</em> could see your saved preferences—<em>not</em> your file.</li>
              <li>If you download a PDF, it's saved to your own device like any other file.</li>
              <li>Using Private/Incognito mode removes this stuff automatically when you close the window.</li>
            </ul>
            <div className="mt-3 text-sm text-neutral-400">
              <p className="mb-1"><span className="font-medium">How to clear it quickly:</span></p>
              <p>
                Press <kbd className="px-1 py-0.5 bg-neutral-800 rounded">Ctrl</kbd>+
                <kbd className="px-1 py-0.5 bg-neutral-800 rounded">Shift</kbd>+
                <kbd className="px-1 py-0.5 bg-neutral-800 rounded">Delete</kbd> (Windows) or{" "}
                <kbd className="px-1 py-0.5 bg-neutral-800 rounded">⌘</kbd>+
                <kbd className="px-1 py-0.5 bg-neutral-800 rounded">Shift</kbd>+
                <kbd className="px-1 py-0.5 bg-neutral-800 rounded">Delete</kbd> (Mac),
                then clear “Cached images/files” and “Site data / local storage” for this site.
              </p>
            </div>
          </div>
          {/* END new section */}

          <div>
            <h2 className="text-xl text-white mb-2">Contact</h2>
            <p>
              Questions? <a className="underline hover:text-neutral-100" href="/statements/contact">Contact us</a>.
            </p>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
