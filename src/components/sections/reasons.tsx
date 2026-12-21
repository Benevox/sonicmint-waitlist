"use client";

import Image from "next/image";
import { AnimatePresence, motion } from "motion/react";
import { useId, useState } from "react";

// The Figma file has one body text and repeats the first title; replace when final copy arrives.
const BODY =
  "Bring your generated tracks into a creative workspace where you can arrange, refine and shape your sound. Everything you need to take your music further, without the complexity of traditional production software.";

const TITLES = [
  "An intuitive AI powered music studio",
  "Turn your ideas into music with AI",
  "More creative control beyond generation",
  "Create, share and discover in one place",
  "An intuitive AI powered music studio",
  "An intuitive AI powered music studio",
];

export function Reasons() {
  const [open, setOpen] = useState<number | null>(null);
  const id = useId();

  return (
    <ul>
      {TITLES.map((title, i) => {
        const isOpen = open === i;
        return (
          <li key={i} className="border-b border-white/5 py-[11px] lg:py-[clamp(3px,1.1svh,11px)] last:border-0">
            <div className={`rounded-2xl transition-colors hover:bg-[#171717] ${isOpen ? "bg-[#171717]" : ""}`}>
              <h3>
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={`${id}-${i}`}
                  onClick={() => setOpen(isOpen ? null : i)}
                  className="flex w-full cursor-pointer items-center justify-between gap-4 px-4 py-8 text-left lg:py-[clamp(12px,3.2svh,32px)] font-display text-lg font-semibold leading-8 tracking-[-0.01em] sm:text-2xl lg:text-[clamp(1.125rem,3.6svh,1.5rem)]"
                >
                  {title}
                  <Image
                    src="/images/chevron.svg"
                    alt=""
                    width={22}
                    height={12}
                    unoptimized
                    className={`shrink-0 transition-transform ${isOpen ? "rotate-180" : ""}`}
                  />
                </button>
              </h3>
              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    id={`${id}-${i}`}
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="overflow-hidden"
                  >
                    <p className="max-w-[555px] px-4 pb-8 text-base leading-6 text-[#d4d4d4]">{BODY}</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
