import type { Metadata } from "next";
import Header from "@/components/common/Header";
import Footer from "@/components/common/Footer";
import { bungee } from "@/components/common/fonts";
import EmailWall, { type WallRow } from "./EmailWall";
import { chinese, glitch, japanese, mono, neon, pixel, script, serif, tall } from "./fonts";
import styles from "./email.module.css";

const EMAIL = "jake@jake.ie";
const ROWS = 21; // enough to cover a tall screen; the extra rows are clipped
const MIDDLE = Math.floor(ROWS / 2);

// Seconds for each row to travel 3000px: wildly different on purpose, from a blur to a crawl,
// so the wall never settles. The middle row (25) stays slow enough to read the address.
const PACES = [4, 70, 9, 33, 2.5, 55, 14, 6, 90, 3.5, 25, 7, 45, 3, 18, 80, 5, 28, 2.8, 60, 11];

// Each row's font and words, in turn. Some add "email me" in Japanese (メールして) or
// "send me an email" in Chinese (给我发邮件) after the address.
const STYLES = [
  { font: pixel.className, text: `${EMAIL}   ` },
  { font: japanese.className, text: `${EMAIL}　メールして　` },
  { font: script.className, text: `${EMAIL}   ` },
  { font: neon.className, text: `${EMAIL}   ` },
  { font: chinese.className, text: `${EMAIL}　给我发邮件　` },
  { font: tall.className, text: `${EMAIL}   ` },
  { font: glitch.className, text: `${EMAIL}   ` },
  { font: serif.className, text: `${EMAIL}   ` },
  { font: japanese.className, text: `ジェイク　メールして　` },
  { font: mono.className, text: `${EMAIL}   ` },
  { font: chinese.className, text: `杰克　给我发邮件　` },
];

// The middle row stays in Bungee (the wall's own font) with just the address, so it reads clearly.
const ROW_LIST: WallRow[] = Array.from({ length: ROWS }, (_, i) => ({
  ...(i === MIDDLE ? { font: "", text: `${EMAIL}   `, main: true } : STYLES[i % STYLES.length]),
  pace: PACES[i % PACES.length],
}));

// Tab title "Email - Jake.ie" (the "%s - Jake.ie" template is in the root layout).
export const metadata: Metadata = {
  title: "Email",
  description: "Email Jake McDermott.",
  alternates: { canonical: "/email" },
};

/** The address strewn across the whole screen, row after row, every row sliding sideways;
 *  anywhere you click opens an email. */
export default function EmailPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Header breadcrumb={{ label: "Email" }} />

      <main className="page-content flex-1 flex flex-col">
        <a href={`mailto:${EMAIL}`} className={`${styles.wall} ${bungee.className}`} aria-label={`Email ${EMAIL}`}>
          <EmailWall rows={ROW_LIST} />
        </a>
      </main>

      <Footer />
    </div>
  );
}
