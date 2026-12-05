import {
  Bebas_Neue,
  Dela_Gothic_One,
  Fraunces,
  Monoton,
  Pacifico,
  Press_Start_2P,
  Rubik_Glitch,
  Space_Mono,
  ZCOOL_KuaiLe,
} from "next/font/google";

// Fonts for the email page's wall only. Not preloaded: the wall fades in once they've arrived
// (see FadeInWhenFontsReady). The Japanese and Chinese fonts come in slices by character
// range, so a visitor only downloads the few slices these rows actually use.
// Next.js needs each font's settings written out in full (no shared variables).
export const pixel = Press_Start_2P({ weight: "400", subsets: ["latin"], display: "swap", preload: false });
export const neon = Monoton({ weight: "400", subsets: ["latin"], display: "swap", preload: false });
export const script = Pacifico({ weight: "400", subsets: ["latin"], display: "swap", preload: false });
export const serif = Fraunces({ style: "italic", subsets: ["latin"], display: "swap", preload: false });
export const tall = Bebas_Neue({ weight: "400", subsets: ["latin"], display: "swap", preload: false });
export const glitch = Rubik_Glitch({ weight: "400", subsets: ["latin"], display: "swap", preload: false });
export const mono = Space_Mono({ weight: "700", subsets: ["latin"], display: "swap", preload: false });
export const japanese = Dela_Gothic_One({ weight: "400", subsets: ["latin"], display: "swap", preload: false });
export const chinese = ZCOOL_KuaiLe({ weight: "400", subsets: ["latin"], display: "swap", preload: false });
