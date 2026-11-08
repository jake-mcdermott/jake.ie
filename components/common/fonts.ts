import { Bungee } from 'next/font/google';

// One shared instance, so the header and the home page title use the same font file.
export const bungee = Bungee({
  weight: '400',
  subsets: ['latin'],
  display: 'swap',
});
