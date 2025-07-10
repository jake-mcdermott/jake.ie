import { useEffect, useState } from 'react';

const messages = [
  'hmm what are you doing on my website... 👀',
  'Proud founder of this enormous megacorp.',
  'Only Next.js can make me look this good.',
  'HEY HEY!! KNOCK BEFORE YOU COME IN HERE.',
  'ChatGPT put this here and I don\'t know how to remove it.',
  'hahaha lol',
  'I don\'t like oil clubs.. 🛢️⚽',
  'I\'m still holding out for jake.com to become available',
  'We are checking..',
  'No, this isn\'t Linktree I made this myself!',
];

export default function TypingText() {
  const [text, setText] = useState('');
  const [charIndex, setCharIndex] = useState(0);
  const [selectedMessage] = useState(() => {
    // Pick a random message once
    return messages[Math.floor(Math.random() * messages.length)];
  });

  useEffect(() => {
    if (charIndex > selectedMessage.length) return;

    const timeout = setTimeout(() => {
      setText(selectedMessage.slice(0, charIndex));
      setCharIndex((prev) => prev + 1);
    }, 20);

    return () => clearTimeout(timeout);
  }, [charIndex, selectedMessage]);

  return (
    <p className="text-white/70 text-base">
      {text}
      {charIndex <= selectedMessage.length && <span className="animate-pulse">|</span>}
    </p>
  );
}
