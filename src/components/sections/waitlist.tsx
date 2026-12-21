import Image from "next/image";
import { LightWaves } from "@/components/ui/light-waves";
import { Logo } from "@/components/ui/logo";
import { WaitlistForm } from "./waitlist-form";

export function Waitlist() {
  return (
    <footer className="mx-auto w-full max-w-[1512px] px-6 pb-12 pt-24 lg:px-[6.35%] lg:pb-6 lg:pt-[clamp(24px,8svh,96px)]">
      <div id="waitlist" className="grid scroll-mt-8 items-center gap-16 lg:grid-cols-[minmax(0,640px)_minmax(0,488px)] lg:justify-between">
        <div className="relative h-[480px] overflow-hidden rounded-[40px] bg-[linear-gradient(white_50%,#0a0212_50%)] lg:aspect-[7/8] lg:h-[clamp(420px,calc(100svh-48px),720px)] lg:max-w-full lg:justify-self-start">
          <LightWaves className="absolute inset-0 size-full scale-110 blur-[6px]" />
          {/* The stripes from the artwork, drifting one stripe-width at a time so the loop is seamless. */}
          <div className="absolute -inset-x-32 -inset-y-14 animate-stripes bg-[url(/images/glass.png)] bg-[length:56px_100%] bg-repeat-x opacity-70 mix-blend-soft-light motion-reduce:animate-none" />
          <div className="absolute left-6 top-8">
            <Logo dark />
          </div>
        </div>

        <div className="flex flex-col items-center text-center">
          <h2 className="font-display text-[clamp(1.875rem,4vw,2.5rem)] font-semibold leading-[1.2] tracking-[-0.02em]">Join the Waitlist</h2>
          <p className="mt-1.5 max-w-[401px] text-lg leading-7 text-white/70">
            Be the first one to know as soon as we launch. No spam, straight to your inbox.
          </p>
          <div className="mt-14 w-full lg:mt-[clamp(20px,6svh,56px)]">
            <WaitlistForm />
          </div>
          <div className="mt-2 flex flex-wrap items-center justify-center gap-4">
            <div className="flex -space-x-2">
              {[1, 2, 3].map((n) => (
                <Image key={n} src={`/images/avatar-${n}.png`} alt="" width={36} height={36} />
              ))}
            </div>
            <p className="text-white/70">Join 400+ people in the waitlist!</p>
          </div>
        </div>
      </div>

      <div className="mt-24 flex flex-col items-center gap-6 lg:mt-[clamp(28px,8svh,96px)] lg:gap-4">
        {/* Add profile links here once the handles are confirmed. */}
        <Image src="/images/socials.svg" alt="Instagram, X and TikTok" width={124} height={32} unoptimized />
        <p className="flex items-center gap-0.5 leading-6 text-white/80">
          <Image src="/images/copyright.svg" alt="©" width={16} height={16} unoptimized />
          2026 Sonicmint All rights reserved
        </p>
      </div>
    </footer>
  );
}
