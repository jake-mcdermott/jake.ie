'use client';

import Pricing from '../components/services/Pricing'
import PageHeader from '../components/services/PageHeader'
import BackLink from '../components/common/BackLink';
import WhatYouGet from '../components/services/WhatYouGet';
import ExampleTemplates from '../components/services/ExampleTemplates';
import ContactForm from '../components/services/ContactForm';
import FAQ from '../components/services/FAQ';
import Footer from '../components/common/Footer';

export default function ServicesPage() {
  return (
    <main className="bg-[#0f0f11] text-white min-h-screen px-6 py-12">
      <BackLink /> 
      <PageHeader />
      <WhatYouGet />
      <ExampleTemplates />
      <Pricing />
      <ContactForm />
      <FAQ />
      <Footer />
    </main>
  );
}