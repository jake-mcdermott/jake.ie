import type { MetadataRoute } from 'next';

// jake.ie/robots.txt: everything may be crawled except the trains API; points at the sitemap.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: '*', allow: '/', disallow: ['/trains/api/'] }],
    sitemap: 'https://jake.ie/sitemap.xml',
  };
}
