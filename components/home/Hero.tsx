import Image from 'next/image';
import TypingText from './TypingText';
import { bungee } from '@/components/common/fonts';

export default function Hero() {
  return (
    <section className="w-full flex flex-col items-center">
      {/* A thin grey rule round the photo, newspaper-plain: no glow. */}
      <div
        className="w-[136px] h-[136px] sm:w-[188px] sm:h-[188px] relative rounded-full overflow-hidden"
        style={{ boxShadow: '0 0 0 1px var(--border)' }}
      >
        {/* Already sized (376px, twice the largest it's shown) and compressed, so it's
            served as is: no resizing on the server, which is slow just after the app wakes. */}
        <Image
          src="/avatar.webp"
          alt="Jake McDermott"
          fill
          unoptimized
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
