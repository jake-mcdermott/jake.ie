import type { MDXComponents } from 'mdx/types';
import Callout from './Callout';
import BlogChart from './BlogChart';

/**
 * Custom MDX component map.
 *
 * Usage in .mdx files (no imports needed — components are pre-registered):
 *
 *   <Callout type="info">Something helpful</Callout>
 *   <Callout type="warning" title="Watch out">Be careful here.</Callout>
 *   <Callout type="tip">Quick shortcut...</Callout>
 *
 *   <BlogChart
 *     type="bar"
 *     labels="Jan,Feb,Mar"
 *     datasets='[{"label":"Visitors","data":[120,200,150]}]'
 *     title="Monthly Visitors"
 *   />
 *
 *   <BlogChart
 *     type="line"
 *     fill
 *     labels="Week 1,Week 2,Week 3"
 *     datasets='[{"label":"Series A","data":[10,40,25]},{"label":"Series B","data":[5,20,35]}]'
 *   />
 */
export const mdxComponents: MDXComponents = {
  // ── Custom components ────────────────────────────────────────────
  Callout,
  BlogChart,
};
