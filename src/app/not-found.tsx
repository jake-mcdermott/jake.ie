'use client';

import Link from 'next/link';
import { useState, useEffect } from 'react';
import Header from '@/components/common/Header';
import Footer from '@/components/common/Footer';

// Every country and territory with a flag emoji, by its two-letter code. The flag is
// those two letters as "regional indicator" characters, and the browser knows each
// one's name, so the quiz needs no list of flags or names of its own.
const CODES = (
  'AD AE AF AG AI AL AM AO AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT ' +
  'BW BY BZ CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM DO DZ EC EE EG EH ' +
  'ER ES ET FI FJ FK FM FO FR GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GS GT GU GW GY HK HN HR HT ' +
  'HU ID IE IL IM IN IO IQ IR IS IT JE JM JO JP KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR ' +
  'LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS MT MU MV MW MX MY MZ NA NC NE NF ' +
  'NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PN PR PS PT PW PY QA RE RO RS RU RW SA SB SC ' +
  'SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ TC TD TF TG TH TJ TK TL TM TN TO TR TT TV ' +
  'TW TZ UA UG US UY UZ VA VC VE VG VI VN VU WF WS XK YE YT ZA ZM ZW'
).split(' ');
// Answers shown in place of the usual name.
const RENAMES: Record<string, string> = { IL: 'Uh Oh...' };
const flagOf = (code: string) => code.replace(/./g, (c) => String.fromCodePoint(127397 + c.charCodeAt(0)));
const names = new Intl.DisplayNames(['en'], { type: 'region' });
const trivia = CODES.map((code) => ({ question: flagOf(code), answer: RENAMES[code] ?? names.of(code) ?? code }));

function shuffle<T>(array: T[]): T[] {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export default function FlagEmojiQuiz404() {

  const [shuffledTrivia, setShuffledTrivia] = useState<typeof trivia | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);

  useEffect(() => {
    setShuffledTrivia(shuffle(trivia));
    setCurrentIndex(0);
  }, []);

  const handleClick = () => {
    if (!showAnswer) {
      setShowAnswer(true);
    } else if (shuffledTrivia) {
      const nextIndex = currentIndex + 1;
      if (nextIndex < shuffledTrivia.length) {
        setCurrentIndex(nextIndex);
        setShowAnswer(false);
      } else {
        setShuffledTrivia(shuffle(trivia));
        setCurrentIndex(0);
        setShowAnswer(false);
      }
    }
  };

  if (!shuffledTrivia) return null;

  const currentFlag = shuffledTrivia[currentIndex];

  return (
    <div className="min-h-screen flex flex-col" style={{ color: 'var(--foreground)' }}>
      <Header />

      <main className="flex-1 flex flex-col justify-center items-center px-6 text-center">
        <div className="flex flex-col items-center gap-1 mb-6">
          <h1 className="text-8xl sm:text-9xl font-extrabold tracking-tight leading-none">
            404
          </h1>
          <p className="text-base sm:text-lg max-w-md leading-tight" style={{ color: 'var(--text-secondary)' }}>
            This page doesn’t exist. How about a flag quiz instead?
          </p>
        </div>

        <p className="text-sm tracking-wide uppercase mb-4" style={{ color: 'var(--text-muted)' }}>
          {currentIndex + 1} / {shuffledTrivia.length}
        </p>

        <div className="flex flex-col items-center mb-6 px-4 max-w-3xl min-h-[240px] sm:min-h-[280px] justify-center">
          {currentFlag && (
            // Remounting on each flag/answer replays a short CSS fade (no animation library needed).
            <div key={currentIndex + (showAnswer ? '-a' : '-q')} className="flag-in">
              <blockquote
                className={`${showAnswer ? 'text-5xl sm:text-6xl' : 'text-9xl sm:text-[10rem]'} italic leading-snug`}
                style={{ color: 'var(--text-primary)' }}
              >
                {showAnswer ? currentFlag.answer : currentFlag.question}
              </blockquote>
            </div>
          )}
        </div>

        <div className="flex flex-row gap-3">
          <button
            onClick={handleClick}
            className="bg-white text-black px-5 py-2 rounded-full font-medium hover:bg-gray-200 transition duration-100 cursor-pointer shadow-sm min-w-[160px]"
          >
            {showAnswer ? 'Next Flag' : 'Reveal'}
          </button>

          <Link
            href="/"
            className="px-5 py-2 rounded-full font-medium transition duration-100 cursor-pointer shadow-sm min-w-[160px]"
            style={{ background: 'var(--border)', color: 'var(--text-primary)', border: '1px solid var(--border)' }}
          >
            Go back home
          </Link>
        </div>
      </main>

      <Footer />
    </div>
  );
}