import { FaEnvelope } from 'react-icons/fa';
import { FaArrowLeft } from 'react-icons/fa';
import Link from 'next/link';
import Header from '@/components/common/Header';

export default function JakeMcDermottCV() {
  return (
    <div className="min-h-screen font-sans tracking-tight" style={{ background: 'var(--background)', color: 'var(--foreground)' }}>
      <Header />

      <div className="max-w-4xl mx-auto px-6 pt-24 pb-12 sm:px-12 space-y-16">

        <div className="flex justify-between items-center">
          <Link
            href="/"
            className="inline-flex items-center gap-1 text-xs px-2 py-[2px] leading-none transition"
            style={{ color: 'var(--text-muted)' }}
          >
            <FaArrowLeft className="w-3 h-3" />
            Back to Home
          </Link>

          <a
            href="/cv.pdf"
            download
            className="text-xs px-2 py-[2px] leading-none transition"
            style={{ color: 'var(--text-muted)' }}
          >
            Download CV (PDF)
          </a>
        </div>

        {/* Header */}
        <header>
          <h1 className="text-4xl sm:text-5xl font-bold mb-2">Jake McDermott</h1>
          <div className="flex flex-wrap items-center gap-3 mb-4 text-sm" style={{ color: 'var(--text-secondary)' }}>
            <span>Dublin, Ireland</span>
            <span className="mx-1 select-none">|</span>
            <a href="mailto:mail@jake.ie" className="hover:underline flex items-center gap-2">
              mail@jake.ie
            </a>
          </div>
        </header>

        {/* Experience */}
        <section>
          <h2 className="text-xl font-semibold mb-4">Professional Experience</h2>
          <div className="space-y-10">

            <div>
              <h3 className="text-lg font-bold">
                Apata, Dublin - <span className="italic font-medium">Senior Platform Engineer</span>
              </h3>
              <p className="text-sm" style={{ color: 'var(--text-muted)' }}>March 2026 - Present</p>
              <p className="mt-2">
                Currently building a cloud platform for Apata.{" "}
                <a
                  href="https://apata.com/"
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ color: 'var(--accent-light)' }}
                  className="underline hover:opacity-80"
                >
                  Find out more about us!
                </a>
              </p>
            </div>

            <div>
              <h3 className="text-lg font-bold">
                Workday Inc, Dublin - <span className="italic font-medium">Senior Software Engineer (DevOps)</span>
              </h3>
              <p className="text-sm" style={{ color: 'var(--text-muted)' }}>July 2017 - June 2025</p>
              <p className="mt-2">
                Original member of Workday's Public Cloud team. Progressed from graduate engineer to senior, helping transform a legacy on-prem architecture into a production-ready public cloud platform now powering Workday's customer offerings.
              </p>
              <ul className="mt-2 list-disc list-inside space-y-1">
                <li>Led migration of DC-hosted infrastructure to AWS and GCP Kubernetes platforms</li>
                <li>Built GitOps workflows (ArgoCD and Tekton), replaced Jenkins pipelines with declarative CD</li>
                <li>Created Kubernetes operators in Go to automate infra and application ops</li>
                <li>Developed scalable frameworks for zero-downtime deployments, DR and multi-cluster networking</li>
              </ul>
            </div>

            <div>
              <h3 className="text-lg font-bold">
                Amazon Web Services, Dublin - <span className="italic font-medium">Software Engineering Intern</span>
              </h3>
              <p className="text-sm" style={{ color: 'var(--text-muted)' }}>Feb 2016 - Aug 2016</p>
              <p className="mt-2">
                Developed a caching layer using Python Flask to improve tool performance in AWS Network Automation. Achieved an 86% reduction in load times, saving over 870 engineering hours annually.
              </p>
            </div>

            <div>
              <h3 className="text-lg font-bold">
                Archway Products Ltd, Leitrim - <span className="italic font-medium">Software Developer Intern</span>
              </h3>
              <p className="text-sm" style={{ color: 'var(--text-muted)' }}>May 2015 - Sep 2016</p>
              <p className="mt-2">
                Built internal tools to automate logistics and financial workflows using Groovy/Grails. Handled tasks like route optimization, payroll calculation and supplier analysis.
              </p>
            </div>
          </div>
        </section>

        {/* Education */}
        <section>
          <h2 className="text-xl font-semibold mb-4">Education</h2>
          <div className="space-y-10">
            <div>
              <h3 className="text-lg font-bold">
                Maynooth University - <span className="italic font-medium">BSc. Computer Science & Software Engineering</span>
              </h3>
              <p className="text-sm" style={{ color: 'var(--text-muted)' }}>Sep 2013 - May 2017</p>
              <p className="mt-1">Graduated with First Class Honours</p>
            </div>

            <div>
              <h3 className="text-lg font-bold">
                Carrick Community School - <span className="italic font-medium">Leaving Certificate</span>
              </h3>
              <p className="text-sm" style={{ color: 'var(--text-muted)' }}>Sep 2008 - May 2013</p>
              <p className="mt-1">Graduated with 420 points 🔥</p>
            </div>
          </div>
        </section>
      </div>

      <footer className="pt-8 pb-4 text-xs text-center" style={{ color: 'var(--footer-text)' }}>
        <p>© {new Date().getFullYear()} Jake McDermott • jake.ie</p>
      </footer>
    </div>
  );
}
