"use client";

import { geoNaturalEarth1, geoPath } from "d3-geo";
import countryCodes from "i18n-iso-countries";
import { useState } from "react";
import { feature } from "topojson-client";
import type { GeometryCollection, Topology } from "topojson-specification";
import atlas from "world-atlas/countries-110m.json";
import type { Stats } from "@/lib/admin";

const WIDTH = 800;
const HEIGHT = 400;
const EMPTY = "#1d2027";
// One hue, dim to bright: brighter purple means more signups on the dark page.
const LOW = [58, 44, 102];
const HIGH = [176, 140, 255];

const topology = atlas as unknown as Topology<{ countries: GeometryCollection<{ name: string }> }>;
// Antarctica is left out so the inhabited world gets the space.
const shapes = feature(topology, topology.objects.countries).features.filter((f) => f.id !== "010");
const path = geoPath(geoNaturalEarth1().fitSize([WIDTH, HEIGHT], { type: "FeatureCollection", features: shapes }));

const regions = new Intl.DisplayNames(["en"], { type: "region" });
export const countryName = (code: string) => (/^[A-Z]{2}$/.test(code) ? (regions.of(code) ?? code) : code);

// Square root, so one dominant country doesn't leave all the others looking empty.
const shade = (count: number, max: number) => {
  const t = Math.sqrt(count / max);
  return `rgb(${LOW.map((low, i) => Math.round(low + (HIGH[i] - low) * t)).join(",")})`;
};

export function WorldMap({ countries }: { countries: Stats["countries"] }) {
  const [hover, setHover] = useState<{ name: string; count: number; x: number; y: number } | null>(null);
  const byNumber = new Map(countries.map((c) => [countryCodes.alpha2ToNumeric(c.country), c]));
  const max = Math.max(1, ...countries.map((c) => c.count));
  const total = countries.reduce((sum, c) => sum + c.count, 0);

  return (
    <div className="relative">
      <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} className="w-full" role="img" aria-label="World map of signups by country. The list beside it has the numbers.">
        {shapes.map((shape, i) => {
          const match = byNumber.get(String(shape.id));
          const count = match?.count ?? 0;
          const name = match ? countryName(match.country) : shape.properties.name;
          const show = (e: { clientX: number; clientY: number; currentTarget: SVGPathElement }) => {
            const box = e.currentTarget.ownerSVGElement!.getBoundingClientRect();
            setHover({ name, count, x: ((e.clientX - box.left) / box.width) * 100, y: ((e.clientY - box.top) / box.height) * 100 });
          };
          return (
            <path
              key={shape.id ?? i}
              d={path(shape) ?? ""}
              fill={count ? shade(count, max) : EMPTY}
              stroke="#0b0d10"
              strokeWidth={0.6}
              className="hover:brightness-150"
              onPointerMove={show}
              onPointerLeave={() => setHover(null)}
            />
          );
        })}
      </svg>
      {hover && (
        <div
          className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-full whitespace-nowrap rounded-lg bg-white px-2.5 py-1.5 text-xs text-ink"
          style={{ left: `${hover.x}%`, top: `calc(${hover.y}% - 10px)` }}
        >
          <strong>{hover.name}</strong> · {hover.count} {total > 0 && hover.count > 0 && `(${Math.round((hover.count / total) * 100)}%)`}
        </div>
      )}
      <div className="mt-3 flex items-center gap-2 text-xs text-white/50">
        <span className="size-3 rounded-sm" style={{ background: EMPTY }} /> none
        <span className="ml-3">1</span>
        <span className="h-3 w-32 rounded-sm" style={{ background: `linear-gradient(to right, rgb(${LOW}), rgb(${HIGH}))` }} />
        <span>{max}</span>
      </div>
    </div>
  );
}
