"use client";

import Image from "next/image";
import { motion, useMotionValueEvent, useReducedMotion, useScroll, useSpring, useTransform } from "motion/react";
import { Fragment, useEffect, useRef, useState, type RefObject } from "react";
import { AuroraChip, SongChip } from "@/components/ui/music-chips";
import { Reasons } from "./reasons";

const STATEMENT =
  "A space where music creation meets discovery. Turn your ideas into music, refine your sound, share your creations, and discover what others are bringing to life. Everything you need to create and experience music, all in one place.";

/** Grey text that turns white, letter by letter, as it scrolls through the viewport. */
function ScrollRevealText({ text }: { text: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.85", "end 0.45"] });

  useMotionValueEvent(scrollYProgress, "change", (value) => {
    ref.current?.style.setProperty("--reveal", String(value * text.length));
  });
  useEffect(() => {
    ref.current?.style.setProperty("--reveal", String(scrollYProgress.get() * text.length));
  }, [scrollYProgress, text]);

  const words = text.split(" ");
  const starts = words.map((_, i) => words.slice(0, i).join(" ").length + (i ? 1 : 0));

  return (
    <p
      ref={ref}
      className="text-center font-display text-[clamp(1.75rem,3.7vw,3.5rem)] font-semibold leading-[1.21] tracking-[-0.02em]"
    >
      <span className="sr-only">{text}</span>
      <span aria-hidden>
        {words.map((word, w) => (
          <Fragment key={w}>
            <span className="inline-block">
              {[...word].map((char, c) => (
                <span
                  key={c}
                  className="motion-reduce:!text-white"
                  style={{
                    color: `color-mix(in srgb, white calc(clamp(0, var(--reveal, 0) - ${starts[w] + c}, 1) * 100%), #737373)`,
                  }}
                >
                  {char}
                </span>
              ))}
            </span>{" "}
          </Fragment>
        ))}
      </span>
    </p>
  );
}

type Box = { x: number; y: number; size: number };

/**
 * One vinyl record that keeps spinning while it travels from the statement
 * section, shrinking until it settles under the "Why Us" heading.
 */
function TravellingVinyl({ container }: { container: RefObject<HTMLDivElement | null> }) {
  const [layout, setLayout] = useState<{ from: Box; to: Box; start: number; end: number } | null>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const root = container.current;
    if (!root) return;
    const measure = () => {
      const base = root.getBoundingClientRect();
      // offset* ignores transforms, so the centring translate on "from" is read from its rect instead.
      const read = (name: string): Box => {
        const r = root.querySelector(`[data-vinyl="${name}"]`)!.getBoundingClientRect();
        return { x: r.left - base.left, y: r.top - base.top, size: r.width };
      };
      const from = read("from");
      const to = read("to");
      const top = base.top + window.scrollY;
      const vh = window.innerHeight;
      const start = top + from.y + from.size / 2 - vh / 2;
      const end = Math.max(start + 1, top + to.y + to.size / 2 - vh * 0.45);
      setLayout({ from, to, start, end });
    };
    const observer = new ResizeObserver(measure);
    observer.observe(root);
    return () => observer.disconnect();
  }, [container]);

  const { scrollY } = useScroll();
  const raw = useTransform(() => {
    const y = scrollY.get();
    return layout ? Math.min(1, Math.max(0, (y - layout.start) / (layout.end - layout.start))) : 0;
  });
  const smooth = useSpring(raw, { stiffness: 120, damping: 26 });
  const progress = reduced ? raw : smooth;
  const at = (key: keyof Box) => () => {
    const p = progress.get();
    return layout ? layout.from[key] + (layout.to[key] - layout.from[key]) * p : 0;
  };
  const x = useTransform(at("x"));
  const y = useTransform(at("y"));
  const size = useTransform(at("size"));

  if (!layout) return null;
  return (
    <motion.div aria-hidden className="pointer-events-none absolute left-0 top-0 z-0 aspect-square" style={{ x, y, width: size }}>
      <div className="relative size-full animate-vinyl motion-reduce:animate-none">
        <Image src="/images/vinyl.png" alt="" fill sizes="681px" className="object-cover" />
      </div>
    </motion.div>
  );
}

export function Story() {
  const ref = useRef<HTMLDivElement>(null);
  return (
    <div ref={ref} className="relative">
      <TravellingVinyl container={ref} />

      <section className="relative mx-auto flex min-h-[640px] w-full max-w-[1512px] items-center justify-center px-6 py-32 lg:min-h-[880px]">
        <div
          data-vinyl="from"
          className="absolute right-[-30%] top-1/2 aspect-square w-[min(60vw,681px)] -translate-y-1/2 lg:right-[-23%] lg:w-[45%] lg:max-w-[681px]"
        />
        <div className="relative z-10 max-w-[1148px]">
          <SongChip className="-top-16 left-0 lg:-left-5" />
          <ScrollRevealText text={STATEMENT} />
          <AuroraChip className="-bottom-12 right-0 lg:-bottom-9 lg:right-[-1%]" />
        </div>
      </section>

      <section className="relative z-10 mx-auto grid w-full max-w-[1512px] content-start gap-12 px-6 py-24 lg:min-h-svh lg:grid-cols-[minmax(0,499px)_minmax(0,660px)] lg:justify-between lg:px-[6.35%] lg:pb-6 lg:pt-[clamp(24px,8svh,104px)]">
        <div className="lg:pt-[clamp(8px,3svh,40px)]">
          <h2 className="font-display text-[clamp(2.25rem,3.7vw,3.5rem)] font-semibold leading-[1.07] tracking-[-0.02em]">
            Why Us? Let’s Tell You <span className="text-lime">Why!</span>
          </h2>
          <div data-vinyl="to" className="mt-6 aspect-square w-[160px] lg:-ml-[17px] lg:w-[min(211px,30svh)]" />
        </div>
        <Reasons />
      </section>
    </div>
  );
}
