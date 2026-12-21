"use client";

import { motion } from "motion/react";
import type { ReactNode } from "react";

/** Seconds between one card starting and the next. */
const STAGGER = 0.25;

/**
 * A card that fades up the first time it scrolls into view, with a band of light
 * that sweeps across once and leaves.
 */
export function RevealCard({ order, className = "", children }: { order: number; className?: string; children: ReactNode }) {
  const delay = order * STAGGER;

  return (
    <motion.article
      className={`relative overflow-hidden ${className}`}
      initial="hidden"
      whileInView="shown"
      viewport={{ once: true, amount: 0.3 }}
      variants={{
        hidden: { opacity: 0, y: 32 },
        shown: { opacity: 1, y: 0, transition: { duration: 0.7, delay, ease: "easeOut" } },
      }}
    >
      {children}
      {/* Driven by the card's state: it starts clipped, so it can't watch itself. */}
      <motion.span
        aria-hidden
        className="pointer-events-none absolute inset-y-0 left-0 z-10 w-1/2 bg-linear-to-r from-transparent via-white/30 to-transparent motion-reduce:hidden"
        style={{ skewX: -16 }}
        variants={{
          hidden: { x: "-150%" },
          shown: { x: "320%", transition: { duration: 1.1, delay: delay + 0.35, ease: "easeInOut" } },
        }}
      />
    </motion.article>
  );
}
