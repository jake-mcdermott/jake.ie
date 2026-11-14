import type { Metadata } from 'next';
import { Lato } from 'next/font/google';
import PopulationScroll from '@/components/famine/PopulationScroll';
import Header from '@/components/common/Header';
import { CENSUS_1841, CENSUS_1841_TABLE1, COUNTIES_1841_SOURCE, IRELAND_1841, LAND_1870, POTATO, BEFORE_1845, RELIGION_1834, PICTURES, UK_1841, VOB_CREDIT, HOLDINGS_1841 } from '@/components/famine/data';
import styles from '@/components/famine/famine.module.css';

// One plain typeface for the whole piece: Lato, the Government of Ireland's own.
const serif = Lato({ subsets: ['latin'], weight: ['400', '700', '900'], variable: '--f-serif', display: 'swap' });

export const metadata: Metadata = {
  title: 'The Great Famine in numbers',
  description: 'Ireland before, during and after the Great Famine, one square for every thousand people.',
  alternates: { canonical: '/famine' },
};

export default function FaminePage() {
  return (
    <div className={`${styles.page} ${serif.variable}`}>
      {/* The site's own header, in black and white here (see famine.module.css). */}
      <Header breadcrumb={{ label: 'Famine' }} />
      <main>
        <PopulationScroll />

        <section className={styles.outro}>
          <h2>1845: the blight</h2>
          <p>Coming next.</p>
          <p className={styles.sources}>
            Sources: <a href={CENSUS_1841.source.url}>{CENSUS_1841.source.label}</a>, taken {CENSUS_1841.taken};
            England, Wales and Scotland: <a href={UK_1841.source.url}>{UK_1841.source.label}</a>;
            Ireland in 1841: <a href={IRELAND_1841.source.url}>{IRELAND_1841.source.label}</a>;
            religion: <a href={RELIGION_1834.source.url}>{RELIGION_1834.source.label}</a>;
            counties: <a href={COUNTIES_1841_SOURCE.url}>{COUNTIES_1841_SOURCE.label}</a>;
            housing and mud cabins by province: <a href={CENSUS_1841_TABLE1.url}>{CENSUS_1841_TABLE1.label}</a>;
            farm sizes: <a href={HOLDINGS_1841.source.url}>{HOLDINGS_1841.source.label}</a>;
            land ownership: {LAND_1870.sources.map((s, i) => <span key={s.url}>{i ? ', ' : ''}<a href={s.url}>{s.label}</a></span>)};
            the potato: {POTATO.sources.map((s, i) => <span key={s.url}>{i ? ', ' : ''}<a href={s.url}>{s.label}</a></span>)};
            pictures: <a href={PICTURES.leaving.credit.url}>{PICTURES.leaving.credit.label}</a>;
            emigration and 1740–41: {BEFORE_1845.sources.map((s, i) => <span key={s.url}>{i ? ', ' : ''}<a href={s.url}>{s.label}</a></span>)}.
          </p>
          <p className={styles.sources}>{VOB_CREDIT}</p>
        </section>
      </main>
    </div>
  );
}
