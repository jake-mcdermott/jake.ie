'use client';

import Link from 'next/link';
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import flags from 'emoji-flags';
import Header from '@/components/common/Header';
import Footer from '@/components/common/Footer';

// Computed once at module load, not on every render
const trivia = flags.data.map(f => ({ question: f.emoji, answer: f.name }));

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
    <div className="min-h-screen flex flex-col" style={{ background: 'var(--background)', color: 'var(--foreground)' }}>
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
            <AnimatePresence mode="wait">
              <motion.div
                key={currentIndex + (showAnswer ? '-a' : '-q')}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.08 }}
              >
                <blockquote
                  className={`${showAnswer ? 'text-5xl sm:text-6xl' : 'text-9xl sm:text-[10rem]'} italic leading-snug`}
                  style={{ color: 'var(--text-primary)' }}
                >
                  {showAnswer ? currentFlag.answer : currentFlag.question}
                </blockquote>
              </motion.div>
            </AnimatePresence>
          )}
        </div>

        <div className="flex flex-row gap-3">
          <button
            onClick={handleClick}
            className="bg-white text-black px-5 py-2 rounded-full font-medium hover:bg-gray-200 transition duration-300 cursor-pointer shadow-sm min-w-[160px]"
          >
            {showAnswer ? 'Next Flag' : 'Reveal'}
          </button>

          <Link
            href="/"
            className="px-5 py-2 rounded-full font-medium transition duration-300 cursor-pointer shadow-sm min-w-[160px]"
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