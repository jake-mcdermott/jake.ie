// app/services/ServicesPageClient.tsx
'use client';

import Pricing from './Pricing';
import PageHeader from './PageHeader';
import BackLink from '../common/BackLink';
import WhatYouGet from './WhatYouGet';
import HowItWorks from './HowItWorks';
import SalesPitch from './SalesPitch';
import ExampleTemplates from './ExampleTemplates';
import ContactForm from './ContactForm';
import FAQ from './FAQ';
import Footer from '../common/Footer';

export default function ServicesPageClient() {
  return (
    <main className="bg-[#0f0f11] text-white min-h-screen px-6 py-12">
      <BackLink />
      <PageHeader />
      <WhatYouGet />
      <SalesPitch />
      <HowItWorks />
      <ExampleTemplates />
      <Pricing />
      <ContactForm />
      <FAQ />
      <Footer />
    </main>
  );
}
