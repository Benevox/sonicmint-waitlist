import Image from "next/image";
import { JoinButton } from "@/components/ui/join-button";
import { Logo } from "@/components/ui/logo";

export function Hero() {
  return (
    <section className="relative mx-auto w-full max-w-[1512px] px-6 pt-8 lg:h-svh lg:min-h-[520px] lg:px-0 lg:pt-[clamp(20px,5svh,48px)]">
      <nav className="flex items-center justify-between gap-4 lg:mx-[6.35%]">
        <Logo />
        <JoinButton className="max-sm:px-5 max-sm:py-3 max-sm:text-sm" />
      </nav>

      <div className="relative z-10 pt-16 lg:absolute lg:left-[6.35%] lg:top-[calc(50%+clamp(35px,2.5svh+25px,50px))] lg:w-[43%] lg:max-w-[650px] lg:-translate-y-1/2 lg:pt-0">
        <h1 className="font-display text-[clamp(2.25rem,8vw,3.5rem)] font-semibold leading-[1.07] tracking-[-0.02em] lg:text-[clamp(2rem,min(3.7vw,7svh),3.5rem)]">
          A new way to create
          <br className="max-lg:hidden" /> and experience music
        </h1>
        <p className="mt-3 max-w-[567px] text-lg leading-7 text-[#bdbdbd]">
          Turn your ideas into music, shape every detail in an intuitive creative studio, and share what you create
          with the world. A new space for making and experiencing music is coming.
        </p>
        <JoinButton className="mt-10 lg:mt-[clamp(20px,4svh,40px)]" />
      </div>

      {/* The cable starts at the headset in this artwork (see CableScene). */}
      <div
        data-cable-start
        className="relative mx-auto mt-12 aspect-[505/536] w-full max-w-[420px] lg:absolute lg:right-[6.08%] lg:top-[calc(50%+clamp(35px,2.5svh+25px,50px))] lg:mt-0 lg:w-[min(33.4%,505px,calc((100svh-190px)*0.942))] lg:max-w-none lg:-translate-y-1/2"
      >
        <Image
          src="/images/hero-glow.svg"
          alt=""
          width={801}
          height={834}
          unoptimized
          className="pointer-events-none absolute left-[-31.2%] top-[-23.1%] h-[155.6%] w-[158.6%] max-w-none"
        />
        <Image
          src="/images/hero-art.png"
          alt="Headphones, music player, vinyl record and keyboard"
          fill
          loading="eager"
          sizes="(min-width: 1024px) 34vw, 420px"
          className="object-cover [mask-image:url(/images/hero-art-mask.svg)] [mask-size:100%_100%]"
        />
      </div>
    </section>
  );
}
