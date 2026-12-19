import type { MetadataRoute } from 'next';

// jake.ie/sitemap.xml: the pages worth finding. Submit it in Google Search Console.
const SITE = 'https://jake.ie';

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  return [
    { url: `${SITE}/`, lastModified: now, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${SITE}/irish-rail-status`, lastModified: now, changeFrequency: 'hourly', priority: 1 },
    { url: `${SITE}/trains`, lastModified: now, changeFrequency: 'daily', priority: 0.9 },
    { url: `${SITE}/bank-holiday`, lastModified: now, changeFrequency: 'monthly', priority: 0.5 },
    { url: `${SITE}/earth`, lastModified: now, changeFrequency: 'yearly', priority: 0.5 },
    { url: `${SITE}/cv`, lastModified: now, changeFrequency: 'yearly', priority: 0.4 },
  ];
}
