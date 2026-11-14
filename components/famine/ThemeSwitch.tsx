'use client';

import { useEffect, useState } from 'react';
import styles from './famine.module.css';

/**
 * A plain "Light / Dark" switch for the Famine page. Same saved setting as the
 * rest of the site ("dark" or "sakura" on <html>), so it stays in step; the
 * page itself shows those as black and white.
 */
export default function ThemeSwitch() {
  const [light, setLight] = useState<boolean | null>(null);

  useEffect(() => { setLight(document.documentElement.classList.contains('sakura')); }, []);

  const flip = () => {
    const next = !light;
    const root = document.documentElement;
    root.classList.remove('dark', 'sakura');
    root.classList.add(next ? 'sakura' : 'dark');
    try { localStorage.setItem('theme', next ? 'sakura' : 'dark'); } catch { /* private mode */ }
    setLight(next);
  };

  if (light === null) return <span className={styles.theme} aria-hidden="true">&nbsp;</span>;
  return (
    <button type="button" className={styles.theme} onClick={flip} aria-label={light ? 'Switch to dark mode' : 'Switch to light mode'}>
      {light ? 'Dark' : 'Light'}
    </button>
  );
}
