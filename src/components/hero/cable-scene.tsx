"use client";

import { useEffect, useRef, type ReactNode } from "react";

/**
 * Wraps the hero and features sections and draws the 3D cable over them: it
 * leaves the headset and plugs into the audio interface as the page scrolls.
 */
export function CableScene({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    let dispose: (() => void) | undefined;
    let cancelled = false;
    // three.js is loaded after the page so it doesn't delay first paint.
    import("./cable-renderer").then(({ createCable }) => {
      if (!cancelled && root.current && canvas.current) dispose = createCable(root.current, canvas.current);
    });
    return () => {
      cancelled = true;
      dispose?.();
    };
  }, []);

  return (
    <div ref={root} className="relative">
      {children}
      <canvas ref={canvas} aria-hidden className="pointer-events-none absolute left-0 top-0 z-20" />
    </div>
  );
}
