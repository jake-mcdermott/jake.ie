'use client';

import { useEffect, useState } from 'react';

const messages = [
  'hmm what are you doing on my website... 👀',
  'proud founder of this enormous megacorp',
  'only next.js can make me look this good',
  'HEY!! KNOCK BEFORE YOU COME IN HERE',
  'hahaha lol',
  'no oil clubs.. 🛢️⚽',
  'I really want jake.com...',
  'we are checking...',
  'no, this isn\'t Linktree!',
  'married man',
  'powered by protein',
  'not associated with the liquid food',
  'm140i enjoyer',
  'Ireland, Comoros, Leeds',
  'jake has trapped me in his website, send help..',
  '404 on here for a surprise',
  'Welcome to my Web Page',
  'having fun, surfin the internet',
  'there are no accidents',
  'ɐıןɐɹʇsnɐ oןןǝɥ'
];

export default function TypingText() {
  const [text, setText] = useState('');
  const [charIndex, setCharIndex] = useState(0);
  const [selectedMessage] = useState(() => {
    return messages[Math.floor(Math.random() * messages.length)];
  });

  useEffect(() => {
    if (charIndex > selectedMessage.length) return;

    const timeout = setTimeout(() => {
      setText(selectedMessage.slice(0, charIndex));
      setCharIndex((prev) => prev + 1);
    }, 12); // quick: the whole line is in well under a second

    return () => clearTimeout(timeout);
  }, [charIndex, selectedMessage]);

  return (
    // Two lines' height reserved, so a message that wraps on a phone doesn't
    // push the rest of the page down as it types.
    <p className="mt-3 min-h-12 max-w-sm sm:max-w-none text-base leading-6 italic text-[var(--text-secondary)]">
      {text}
      {charIndex <= selectedMessage.length && (
        <span className="animate-pulse text-[var(--text-primary)]">|</span>
      )}
    </p>
  );
}
