"use client";

import Image from "next/image";
import { motion } from "motion/react";
import type { ReactNode } from "react";

const PAUSE = "M35 16H31.25C30.8522 16 30.4706 16.158 30.1893 16.4393C29.908 16.7206 29.75 17.1022 29.75 17.5V32.5C29.75 32.8978 29.908 33.2794 30.1893 33.5607C30.4706 33.842 30.8522 34 31.25 34H35C35.3978 34 35.7794 33.842 36.0607 33.5607C36.342 33.2794 36.5 32.8978 36.5 32.5V17.5C36.5 17.1022 36.342 16.7206 36.0607 16.4393C35.7794 16.158 35.3978 16 35 16ZM35 32.5H31.25V17.5H35V32.5ZM25.25 16H21.5C21.1022 16 20.7206 16.158 20.4393 16.4393C20.158 16.7206 20 17.1022 20 17.5V32.5C20 32.8978 20.158 33.2794 20.4393 33.5607C20.7206 33.842 21.1022 34 21.5 34H25.25C25.6478 34 26.0294 33.842 26.3107 33.5607C26.592 33.2794 26.75 32.8978 26.75 32.5V17.5C26.75 17.1022 26.592 16.7206 26.3107 16.4393C26.0294 16.158 25.6478 16 25.25 16ZM25.25 32.5H21.5V17.5H25.25V32.5Z";

// [x, top, bottom, played], taken from the Figma waveform. The artwork clips it at x=180,
// which leaves the padding on the right.
const BARS = [[52.9,23.43,26.57,1],[57.9,23.85,26.15,1],[62.9,20.91,29.09,1],[67.9,22.63,27.37,1],[72.9,21.44,28.56,1],[77.9,22.62,27.38,1],[82.9,24.46,25.54,1],[87.9,23.52,26.48,1],[92.9,24.36,25.64,1],[97.9,22.28,27.72,1],[102.9,22,28,1],[107.9,22.65,27.35,1],[112.9,20.31,29.69,1],[117.9,23.16,26.84,1],[122.9,23.01,26.99,1],[127.9,23.46,26.54,0],[132.9,22.16,27.84,0],[137.9,23.79,26.21,0],[142.9,20.7,29.3,0],[147.9,20.84,29.16,0],[152.9,24.77,25.23,0],[157.9,21.18,28.82,0],[162.9,23.97,26.03,0],[167.9,22.28,27.72,0],[172.9,24.59,25.41,0],[177.9,22.81,27.19,0],[182.9,23.33,26.67,0],[187.9,24.13,25.87,0],[192.9,20.61,29.39,0],[197.9,20.89,29.11,0],[202.9,24.67,25.33,0],[207.9,24.15,25.86,0],[212.9,24.47,25.53,0],[217.9,23.47,26.53,0]];

/**
 * Bobs gently, can be picked up and dragged, and springs back when let go.
 * The drag sits outside the tilted artwork so it follows the pointer exactly.
 */
function Draggable({ className, delay = 0, children }: { className: string; delay?: number; children: ReactNode }) {
  return (
    <motion.div
      aria-hidden
      className={`absolute z-20 cursor-grab select-none active:cursor-grabbing ${className}`}
      drag
      dragSnapToOrigin
      dragElastic={1}
      dragTransition={{ bounceStiffness: 320, bounceDamping: 18 }}
      whileHover={{ scale: 1.06 }}
      whileDrag={{ scale: 1.12 }}
    >
      <motion.div animate={{ y: [0, -7, 0] }} transition={{ duration: 3.2, delay, repeat: Infinity, ease: "easeInOut" }}>
        {children}
      </motion.div>
    </motion.div>
  );
}

/** The purple "song playing" card, with a moving waveform. */
export function SongChip({ className }: { className: string }) {
  return (
    <Draggable className={className}>
      <svg viewBox="0 0 200 50" className="h-auto w-[200px] -rotate-[12.82deg] max-sm:w-36">
        <rect width="200" height="50" rx="25" fill="#8B5CF6" />
        <path d={PAUSE} fill="white" />
        {BARS.filter(([x]) => x < 180).map(([x, top, bottom, played], i) => (
          <line
            key={x}
            x1={x}
            x2={x}
            y1={top}
            y2={bottom}
            strokeWidth="3"
            strokeLinecap="round"
            stroke={played ? "#C7F65C" : "#C4B5FD"}
            opacity={played ? 1 : 0.8}
            className="animate-equalize motion-reduce:animate-none"
            style={{ animationDelay: `-${(i * 0.37) % 1.1}s` }}
          />
        ))}
      </svg>
    </Draggable>
  );
}

/** The lime "now liked" card, with a beating heart. */
export function AuroraChip({ className }: { className: string }) {
  return (
    <Draggable className={className} delay={1.4}>
      <div className="flex h-[50px] w-[180px] -rotate-[7.04deg] items-center justify-between rounded-full bg-lime px-3.5 text-black">
        <div className="flex items-center gap-2">
          <Image src="/images/pfp-aurora.png" alt="" width={32} height={32} draggable={false} className="rounded-full" />
          <div className="flex flex-col gap-0.5">
            <span className="font-display text-xs leading-3">Aurora</span>
            <span className="text-[10px] leading-[10px] text-[#3d3d3d]">Tales of moon</span>
          </div>
        </div>
        <Image
          src="/images/heart.svg"
          alt=""
          width={24}
          height={24}
          unoptimized
          draggable={false}
          className="animate-heartbeat motion-reduce:animate-none"
        />
      </div>
    </Draggable>
  );
}
