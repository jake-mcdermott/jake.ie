import type { Metadata } from 'next';
import Header from '@/components/common/Header';
import { inter } from '@/components/common/fonts';
import Footer from '@/components/common/Footer';

// Tab title "CV - Jake.ie" (the "%s - Jake.ie" template is in the root layout).
const DESCRIPTION =
  "Jake McDermott's CV: Technical Lead at Apata, and eight years on Workday's public cloud team (Kubernetes, GitOps, Go).";

export const metadata: Metadata = {
  title: 'CV',
  description: DESCRIPTION,
  alternates: { canonical: '/cv' },
  // A page's openGraph replaces the layout's whole, so it repeats siteName and locale.
  openGraph: { title: 'Jake McDermott, CV', description: DESCRIPTION, url: '/cv', siteName: 'Jake.ie', locale: 'en_IE', type: 'profile' },
};

/**
 * One job or qualification: where, then what, then when, each on its own line.
 * Stacked rather than "Company - Role" on one line, which wrapped mid-title on phones.
 */
function Entry({ where, what, when, children }: { where: string; what: string; when: string; children: React.ReactNode }) {
  return (
    <div className="cv-entry">
      <h3 className="text-base sm:text-lg font-bold leading-snug">{where}</h3>
      <p className="italic font-medium leading-snug" style={{ color: 'var(--text-secondary)' }}>{what}</p>
      <p className="text-sm mt-0.5" style={{ color: 'var(--text-muted)' }}>{when}</p>
      <div className="mt-2 space-y-2">{children}</div>
    </div>
  );
}

const link = 'underline underline-offset-2 hover:opacity-80';

export default function JakeMcDermottCV() {
  return (
    <div className={`min-h-screen flex flex-col font-sans tracking-tight ${inter.variable}`} style={{ color: 'var(--foreground)' }}>
      <Header breadcrumb={{ label: 'CV' }} />

      {/* Slightly smaller body text on phones, so lines aren't three words long. */}
      <div className="page-content flex-1 max-w-4xl mx-auto w-full px-5 pt-4 pb-12 sm:px-12 sm:pt-6 space-y-8 sm:space-y-10 text-[15px] sm:text-base leading-relaxed">

        <header>
          <h1 className="page-title mb-3">Jake McDermott</h1>
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm" style={{ color: 'var(--text-secondary)' }}>
            <span>Dublin, Ireland</span>
            <span className="select-none" aria-hidden>·</span>
            <a href="mailto:jake@jake.ie" className="hover:underline">jake@jake.ie</a>
            {/* cv-nav: hidden when printing (see globals.css) */}
            <span className="cv-nav select-none" aria-hidden>·</span>
            <a href="/cv.pdf" download className="cv-nav hover:underline">Download PDF</a>
          </div>
        </header>

        <section>
          <h2 className="page-h2 mb-4">Professional Experience</h2>
          <div className="space-y-8 sm:space-y-10">

            <Entry where="Apata, Dublin" what="Technical Lead" when="March 2026 – Present">
              <p>
                Currently building a cloud platform for{' '}
                <a href="https://apata.io" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--accent-light)' }} className={link}>
                  Apata
                </a>
                .
              </p>
            </Entry>

            <Entry where="Workday Inc, Dublin" what="Senior Software Engineer (Devops)" when="July 2017 – June 2025">
              <p>
                Original member of Workday's Public Cloud team. Progressed from graduate engineer to senior, helping transform a legacy on-prem architecture into a production-ready public cloud platform now powering Workday's customer offerings.
              </p>
              {/* list-outside with padding: wrapped lines line up with the text, not under the bullet. */}
              <ul className="list-disc list-outside pl-5 space-y-1">
                <li>Led migration of DC-hosted infrastructure to AWS and GCP Kubernetes platforms</li>
                <li>Built GitOps workflows (ArgoCD and Tekton), replaced Jenkins pipelines with declarative CD</li>
                <li>Created Kubernetes operators in Go to automate infra and application ops</li>
                <li>Developed scalable frameworks for zero-downtime deployments, DR and multi-cluster networking</li>
              </ul>
            </Entry>

            <Entry where="Amazon Web Services, Dublin" what="Software Engineering Intern" when="Feb 2016 – Aug 2016">
              <p>
                Developed a caching layer using Python Flask to improve tool performance in AWS Network Automation. Achieved an 86% reduction in load times, saving over 870 engineering hours annually.
              </p>
            </Entry>

            <Entry where="Archway Products Ltd, Leitrim" what="Software Developer Intern" when="May 2015 – Sep 2016">
              <p>
                Built internal tools to automate logistics and financial workflows using Groovy/Grails. Handled tasks like route optimization, payroll calculation and supplier analysis.
              </p>
            </Entry>
          </div>
        </section>

        <section>
          <h2 className="page-h2 mb-4">Education</h2>
          <div className="space-y-8 sm:space-y-10">
            <Entry where="Maynooth University" what="BSc. Computer Science & Software Engineering" when="Sep 2013 – May 2017">
              <p>Graduated with First Class Honours</p>
            </Entry>

            <Entry where="Carrick Community School" what="Leaving Certificate" when="Sep 2008 – May 2013">
              <p>Graduated with 420 points 🔥</p>
            </Entry>
          </div>
        </section>
      </div>

      <Footer />
    </div>
  );
}
