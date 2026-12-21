"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

const DURATION_MS = 900;
/** How much of the fade each grain takes: smaller is speckier, larger is smoother. */
const SOFTNESS = 0.35;

const MASK = "[mask-image:url(/images/hero-art-mask.svg)] [mask-size:100%_100%]";

/**
 * The hero artwork, which arrives grain by grain the first time it is in view. A canvas
 * plays the fade, then hands over to the normal image.
 */
export function HeroArt() {
  const image = useRef<HTMLImageElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [done, setDone] = useState(false);

  useEffect(() => {
    const img = image.current;
    const surface = canvas.current;
    if (!img || !surface) return;

    let frame = 0;
    let cancelled = false;

    const play = async () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return setDone(true);
      await img.decode();
      const width = img.clientWidth;
      const height = img.clientHeight;
      const context = surface.getContext("2d", { willReadFrequently: true });
      if (cancelled) return;
      if (!context || !width || !height) return setDone(true);

      surface.width = width;
      surface.height = height;
      // Same crop as object-cover.
      const scale = Math.max(width / img.naturalWidth, height / img.naturalHeight);
      const w = img.naturalWidth * scale;
      const h = img.naturalHeight * scale;
      context.drawImage(img, (width - w) / 2, (height - h) / 2, w, h);

      const pixels = context.getImageData(0, 0, width, height);
      const alpha = new Uint8ClampedArray(width * height);
      const grain = new Float32Array(width * height);
      for (let i = 0; i < alpha.length; i++) {
        alpha[i] = pixels.data[i * 4 + 3];
        grain[i] = Math.random();
      }

      let start = 0;
      const step = (now: number) => {
        start ||= now;
        const t = Math.min(1, (now - start) / DURATION_MS);
        // Eased out, so most of the picture shows up early.
        const reach = (1 - (1 - t) ** 2) * (1 + SOFTNESS);
        for (let i = 0; i < alpha.length; i++) {
          pixels.data[i * 4 + 3] = alpha[i] * ((reach - grain[i]) / SOFTNESS);
        }
        context.putImageData(pixels, 0, 0);
        if (t < 1) frame = requestAnimationFrame(step);
        else setDone(true);
      };
      frame = requestAnimationFrame(step);
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        // If anything goes wrong, show the artwork without the effect.
        play().catch(() => setDone(true));
      },
      { threshold: 0.05 },
    );
    observer.observe(surface);

    return () => {
      cancelled = true;
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <>
      <Image
        ref={image}
        src="/images/hero-art.png"
        alt="Headphones, music player, vinyl record and keyboard"
        fill
        preload
        sizes="(min-width: 1024px) 34vw, 420px"
        className={`object-cover motion-reduce:opacity-100 ${MASK} ${done ? "" : "opacity-0"}`}
      />
      <canvas ref={canvas} aria-hidden className={`pointer-events-none absolute inset-0 size-full ${MASK} ${done ? "hidden" : ""}`} />
    </>
  );
}
