import type { Stats } from "@/lib/admin";

const day = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });
const weekLabel = (weekStart: string) => day.format(new Date(`${weekStart}T00:00:00Z`));

/** Signups per week as one series of bars, with a tooltip on hover or keyboard focus. */
export function WeeklyChart({ weeks }: { weeks: Stats["weekly"] }) {
  const max = Math.max(1, ...weeks.map((w) => w.count));
  const every = Math.ceil(weeks.length / 8) || 1;

  return (
    <div>
      <p className="mb-6 text-xs text-white/50">Busiest week: {Math.max(0, ...weeks.map((w) => w.count))}</p>
      <ul className="flex h-48 items-end gap-0.5 border-b border-white/15">
        {weeks.map((week, i) => (
          <li
            key={week.weekStart}
            tabIndex={0}
            aria-label={`Week of ${weekLabel(week.weekStart)}: ${week.count} joined`}
            className="group relative flex h-full flex-1 items-end justify-center outline-none"
          >
            <span
              className="w-full max-w-9 rounded-t bg-violet group-hover:bg-lavender group-focus:bg-lavender"
              style={{ height: `${(week.count / max) * 100}%` }}
            />
            <span
              className={`pointer-events-none absolute bottom-full z-10 hidden whitespace-nowrap rounded-lg bg-white px-2.5 py-1.5 text-xs text-ink group-hover:block group-focus:block ${
                i < weeks.length / 2 ? "left-0" : "right-0"
              }`}
            >
              <strong>{week.count}</strong> · week of {weekLabel(week.weekStart)}
            </span>
          </li>
        ))}
      </ul>
      <div aria-hidden className="mt-2 flex gap-0.5 text-xs text-white/50">
        {weeks.map((week, i) => (
          <span key={week.weekStart} className="flex-1 whitespace-nowrap">
            {i % every === 0 ? weekLabel(week.weekStart) : ""}
          </span>
        ))}
      </div>
    </div>
  );
}
