import Image from "next/image";
import { RevealCard } from "@/components/ui/reveal-card";

// Bar heights taken from the Figma waveform layer (278 x 107).
const BARS = [31.7, 29.3, 50.7, 74.2, 48.6, 56.4, 75.8, 50.9, 57.1, 15.4, 47.8, 34.5, 35.1, 78.4, 46.5, 51.4, 45.5, 68.3, 24.9];

function Waveform() {
  return (
    <svg viewBox="0 0 278 107" className="h-[107px] w-full min-w-0 max-w-[278px] lg:h-[clamp(56px,18svh,107px)]" aria-hidden>
      {BARS.map((height, i) => (
        <line
          key={i}
          x1={11 + i * 14}
          x2={11 + i * 14}
          y1={53.5 - height / 2}
          y2={53.5 + height / 2}
          stroke="var(--color-lime)"
          strokeWidth={6}
          strokeLinecap="round"
          className="origin-center animate-soundwave [transform-box:fill-box] motion-reduce:animate-none"
          style={{ animationDelay: `${-((i * 7) % 11) / 10}s`, animationDuration: `${0.8 + (i % 5) * 0.15}s` }}
        />
      ))}
    </svg>
  );
}

export function Features() {
  return (
    <section className="mx-auto w-full max-w-[1512px] px-6 pb-24 pt-14 lg:px-[6.35%] lg:pt-[max(56px,24svh)] lg:pb-[110px]">
      {/* The cable plugs into this device (see CableScene). */}
      <div data-cable-end className="relative mx-auto h-[146px] w-[219px]">
        <Image src="/images/audio-interface.png" alt="Audio interface" fill sizes="219px" className="object-cover" />
      </div>

      <header className="mx-auto mt-2 flex max-w-[637px] flex-col gap-4 text-center font-display font-semibold">
        <h2 className="text-[clamp(1.875rem,4vw,2.5rem)] leading-[1.2] tracking-[-0.02em]">Create without limits</h2>
        <p className="text-lg leading-7 text-white/70 sm:text-xl">
          Turn your musical ideas into reality with AI-powered creation and intuitive editing tools.
        </p>
      </header>

      <div className="mt-16 grid gap-5 lg:grid-cols-2 lg:h-[clamp(440px,calc(100svh-40px),714px)] lg:grid-rows-[2fr_3fr]">
        <RevealCard order={0} className="h-[520px] rounded-[32px] bg-lavender sm:h-[714px] lg:row-span-2 lg:h-auto">
          <h3 className="mx-auto max-w-[408px] px-6 pt-12 text-center font-display text-[clamp(1.75rem,3.5vw,2.5rem)] font-semibold leading-[1.2] tracking-[-0.02em] text-black lg:px-0 lg:pt-[clamp(28px,9svh,82px)] lg:text-[clamp(1.75rem,min(3.5vw,6svh),2.5rem)]">
            Create and edit your music
          </h3>
          <div className="absolute left-[18px] top-[240px] aspect-[800/450] w-[800px] lg:top-1/2 lg:w-[123%] rotate-[12.44deg] overflow-hidden rounded-[32px] border-4 border-white sm:top-[360px]">
            <Image src="/images/studio.png" alt="SonicMint studio with multi-track editor" fill sizes="800px" className="object-cover" />
          </div>
        </RevealCard>

        <RevealCard order={1} className="flex flex-col justify-center gap-6 rounded-[32px] bg-[#202020] p-8 lg:gap-3 lg:py-4 xl:gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="max-w-[305px] lg:w-1/2 lg:shrink-0">
            <h3 className="font-display text-[32px] font-semibold leading-tight tracking-[-0.015em] lg:text-[clamp(1.375rem,4.5svh,2rem)]">Find your sound</h3>
            <p className="mt-3 text-lg leading-7 lg:mt-2 lg:text-[clamp(0.875rem,2.7svh,1.125rem)] lg:leading-normal">Explore fresh sounds, find emerging artists, and discover music worth listening to.</p>
          </div>
          <Waveform />
        </RevealCard>

        <RevealCard order={2} className="flex flex-col items-center justify-center rounded-[32px] bg-violet px-8 py-14 text-center lg:py-4">
          <h3 className="font-display text-[clamp(1.5rem,3vw,2rem)] font-semibold leading-tight tracking-[-0.015em] lg:text-[clamp(1.375rem,4.5svh,2rem)]">Give your music a stage</h3>
          <p className="mt-3 max-w-[551px] text-lg leading-7 lg:text-[clamp(0.875rem,2.7svh,1.125rem)] lg:leading-normal">
            Publish your creations, share them with listeners, and connect with a growing community of music lovers.
            Give your sound a place to be heard, appreciated, and discovered by new audiences.
          </p>
          <a
            href="#waitlist"
            className="mt-12 flex h-[60px] shrink-0 lg:mt-[clamp(14px,4svh,48px)] lg:h-[clamp(44px,8svh,60px)] items-center gap-2 rounded-lg bg-white/20 px-6 font-button font-semibold transition hover:bg-white/30"
          >
            Get Access
            <Image src="/images/arrow-forward.svg" alt="" width={20} height={20} unoptimized />
          </a>
        </RevealCard>
      </div>
    </section>
  );
}
