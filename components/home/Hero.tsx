import Image from 'next/image';
import TypingText from './TypingText';
import { bungee } from '@/components/common/fonts';

export default function Hero() {
  return (
    <section className="w-full flex flex-col items-center">
      {/* A thin, faint ring in the theme's accent (gold in Leitrim dark, pink in sakura). */}
      <div
        className="w-[136px] h-[136px] sm:w-[188px] sm:h-[188px] relative rounded-full overflow-hidden"
        style={{ boxShadow: '0 0 0 2px color-mix(in srgb, var(--accent-light) 40%, transparent), 0 10px 30px rgba(0, 0, 0, 0.3)' }}
      >
        <Image
          src="/web-app-manifest-512x512.png"
          alt="Jake McDermott"
          fill
          sizes="(min-width: 640px) 188px, 136px"
          className="object-cover"
          priority
        />
      </div>

      <h1 className={`text-[1.85rem] leading-none sm:text-6xl mt-6 whitespace-nowrap text-[var(--text-primary)] ${bungee.className}`}>
        Jake McDermott
      </h1>

      <TypingText />
    </section>
  );
}
