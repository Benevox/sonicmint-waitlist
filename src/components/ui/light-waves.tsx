"use client";

import { useEffect, useRef } from "react";

// Painted small and scaled up by CSS, which gives the soft, glowing edges for free.
const WIDTH = 180;
const HEIGHT = 210;

const HOLD = 2.6; // seconds a shape rests
const MORPH = 2.4; // seconds to flow into the next one

const bump = (x: number, at: number, width: number) => Math.exp(-(((x - at) / width) ** 2));

/**
 * Each shape gives the height of the purple band (0 = top, 1 = bottom) across the panel.
 * The first one is the Figma artwork.
 */
const SHAPES: ((x: number) => number)[] = [
  (x) => 0.45 - 0.17 * bump(x, 0.26, 0.24) + 0.17 * bump(x, 0.76, 0.24),
  // one tall peak
  (x) => 0.62 - 0.36 * bump(x, 0.5, 0.2),
  // sound wave
  (x) => 0.46 + 0.14 * Math.sin(x * Math.PI * 4),
  // equaliser bars
  (x) => {
    const bars = [0.56, 0.38, 0.5, 0.27, 0.44, 0.32, 0.58];
    const at = Math.min(6, Math.max(0, x * 7 - 0.5));
    const i = Math.min(5, Math.floor(at));
    // Flat along each bar, with a short rounded step to the next.
    const k = Math.min(1, Math.max(0, (at - i - 0.3) / 0.4));
    return bars[i] + (bars[i + 1] - bars[i]) * k * k * (3 - 2 * k);
  },
  // a beat
  (x) => 0.52 - 0.28 * bump(x, 0.42, 0.06) + 0.2 * bump(x, 0.56, 0.06),
];

/** Colour by distance below the band: [distance, r, g, b]. */
const STOPS = [
  [-0.19, 255, 255, 255],
  [-0.075, 189, 164, 246],
  [0, 148, 112, 232],
  [0.11, 58, 32, 98],
  [0.24, 10, 2, 18],
];

function paint(data: Uint8ClampedArray, t: number) {
  const cycle = HOLD + MORPH;
  const index = Math.floor(t / cycle);
  const from = SHAPES[index % SHAPES.length];
  const to = SHAPES[(index + 1) % SHAPES.length];
  const p = Math.max(0, (t % cycle) - HOLD) / MORPH;
  const mix = p * p * (3 - 2 * p);

  for (let col = 0; col < WIDTH; col++) {
    const x = col / (WIDTH - 1);
    const ripple = 0.022 * Math.sin(x * 9 - t * 1.3) + 0.014 * Math.sin(x * 23 + t * 0.9);
    const band = from(x) * (1 - mix) + to(x) * mix + ripple;
    // The vertical streaks: two sets sliding past each other.
    const streak = 0.012 * Math.sin(col * 0.33 - t * 1.7) + 0.003 * Math.sin(col * 0.81 + t * 1.1);
    const shine = 1 + 0.07 * Math.sin(col * 0.95 + t * 1.4);

    for (let row = 0; row < HEIGHT; row++) {
      const d = row / (HEIGHT - 1) - band - streak;
      let next = 1;
      while (next < STOPS.length - 1 && d > STOPS[next][0]) next++;
      const a = STOPS[next - 1];
      const b = STOPS[next];
      const k = Math.min(1, Math.max(0, (d - a[0]) / (b[0] - a[0])));
      // Streaks show in the colour, not in the clean white at the top.
      const light = d < -0.19 ? 1 : shine;
      const i = (row * WIDTH + col) * 4;
      data[i] = (a[1] + (b[1] - a[1]) * k) * light;
      data[i + 1] = (a[2] + (b[2] - a[2]) * k) * light;
      data[i + 2] = (a[3] + (b[3] - a[3]) * k) * light;
      data[i + 3] = 255;
    }
  }
}

/** Moving light and shadow that flows between shapes. Animates only while on screen. */
export function LightWaves({ className = "" }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;

    const image = context.createImageData(WIDTH, HEIGHT);
    const draw = (t: number) => {
      paint(image.data, t);
      context.putImageData(image, 0, 0);
    };
    draw(0);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let frame = 0;
    let elapsed = 0;
    let last = 0;
    const loop = (now: number) => {
      elapsed += last ? (now - last) / 1000 : 0;
      last = now;
      draw(elapsed);
      frame = requestAnimationFrame(loop);
    };
    const observer = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      last = 0;
      if (entry.isIntersecting) frame = requestAnimationFrame(loop);
    });
    observer.observe(canvas);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, []);

  return <canvas ref={ref} width={WIDTH} height={HEIGHT} aria-hidden className={className} />;
}
