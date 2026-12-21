"use client";

import { useQuery } from "@tanstack/react-query";
import { useEffect, type ReactNode } from "react";
import { adminApi, ApiError } from "@/lib/admin";
import { useAdminStore } from "@/stores/admin-store";
import { WeeklyChart } from "./weekly-chart";
import { countryName, WorldMap } from "./world-map";

const when = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeStyle: "short" });

/** One panel of the dashboard. */
function Card({ title, className = "", children }: { title: string; className?: string; children: ReactNode }) {
  return (
    <section className={`rounded-3xl bg-[#15171c] p-6 ${className}`}>
      <h2 className="mb-4 text-sm text-white/60">{title}</h2>
      {children}
    </section>
  );
}

export function Dashboard({ token }: { token: string }) {
  const setToken = useAdminStore((s) => s.setToken);
  const { data, error, isFetching, refetch } = useQuery({
    queryKey: ["admin-stats", token],
    queryFn: () => adminApi.stats(token),
    retry: false,
  });

  const expired = error instanceof ApiError && error.status === 401;
  useEffect(() => {
    if (expired) setToken(null);
  }, [expired, setToken]);

  const change = data ? data.last7Days - data.previous7Days : 0;
  const share = (count: number) => (data?.total ? (count / data.total) * 100 : 0);

  return (
    <div className="mt-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-display text-3xl font-semibold">Waitlist</h1>
        <div className="flex gap-3 text-sm">
          <button type="button" onClick={() => void refetch()} className="cursor-pointer rounded-full bg-white/10 px-4 py-2">
            {isFetching ? "Refreshing…" : "Refresh"}
          </button>
          <button type="button" onClick={() => setToken(null)} className="cursor-pointer rounded-full bg-white/10 px-4 py-2">
            Log out
          </button>
        </div>
      </div>

      {error && !expired && (
        <p role="alert" className="mt-6 text-pink">
          {error.message}
        </p>
      )}
      {!data && !error && <p className="mt-6 text-white/60">Loading…</p>}

      {data && (
        <div className="mt-6 grid gap-4 lg:grid-cols-3">
          <Card title="People on the waitlist">
            <p className="text-5xl font-semibold">{data.total.toLocaleString("en")}</p>
          </Card>
          <Card title="Joined in the last 7 days">
            <p className="text-5xl font-semibold">{data.last7Days.toLocaleString("en")}</p>
            <p className="mt-2 text-sm text-white/60">
              {change === 0 ? "Same as" : `${change > 0 ? "▲" : "▼"} ${Math.abs(change)} ${change > 0 ? "more" : "fewer"} than`} the 7 days before
            </p>
          </Card>
          <Card title="Countries">
            <p className="text-5xl font-semibold">{data.countries.length}</p>
            <p className="mt-2 text-sm text-white/60">{data.unknownCountry} signups with no known country</p>
          </Card>

          <Card title="Joins per week" className="lg:col-span-3">
            {data.weekly.length ? <WeeklyChart weeks={data.weekly} /> : <p className="text-white/60">No signups yet.</p>}
          </Card>

          <Card title="Where they joined from" className="lg:col-span-2">
            <WorldMap countries={data.countries} />
          </Card>
          <Card title="By country">
            <ul className="max-h-[420px] space-y-3 overflow-y-auto pr-1">
              {data.countries.map((c) => (
                <li key={c.country} className="text-sm">
                  <div className="flex justify-between gap-3">
                    <span>{countryName(c.country)}</span>
                    <span className="tabular-nums text-white/60">
                      {c.count} · {Math.round(share(c.count))}%
                    </span>
                  </div>
                  <div className="mt-1 h-1.5 rounded-full bg-white/5">
                    <div className="h-full rounded-full bg-violet" style={{ width: `${share(c.count)}%` }} />
                  </div>
                </li>
              ))}
              {!data.countries.length && <li className="text-sm text-white/60">No countries yet.</li>}
            </ul>
          </Card>

          <Card title="Most recent signups" className="lg:col-span-3">
            <div className="max-h-96 overflow-auto">
              <table className="w-full text-left text-sm">
                <thead className="text-white/50">
                  <tr>
                    <th className="pb-2 font-normal">Email</th>
                    <th className="pb-2 font-normal">Country</th>
                    <th className="pb-2 font-normal">Joined</th>
                  </tr>
                </thead>
                <tbody>
                  {data.recent.map((r) => (
                    <tr key={r.email} className="border-t border-white/5">
                      <td className="py-2 pr-4">{r.email}</td>
                      <td className="py-2 pr-4">{r.country ? countryName(r.country) : "Unknown"}</td>
                      <td className="whitespace-nowrap py-2">{when.format(new Date(r.joinedAt))}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
