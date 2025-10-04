// app/services/page.tsx

export const metadata = {
  title: 'Jake.ie Web Services',
  description: 'Simple, modern websites for Irish businesses. See pricing, features and examples.',
  openGraph: {
    title: 'Jake.ie Web Services',
    description: 'Simple, modern websites for Irish businesses. See pricing, features and examples.',
    images: ['/services/opengraph-image.png'],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Jake.ie Web Services',
    description: 'Simple, modern websites for Irish businesses.',
    images: ['/services/opengraph-image.png'],
  },
  alternates: {
    canonical: 'https://jake.ie/services',
  },
};

import ServicesPageClient from '../components/services/ServicesPage';

export default function ServicesPage() {
  return <ServicesPageClient />;
}
