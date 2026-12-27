"use client";

import { useSyncExternalStore } from "react";
import { eventInfo } from "@/data/event";

const target = Date.parse(eventInfo.startsAt);

const subscribe = (tick: () => void) => {
  const id = setInterval(tick, 1000);
  return () => clearInterval(id);
};
const secondsLeft = () => Math.max(0, Math.ceil((target - Date.now()) / 1000));

/** Live countdown to `eventInfo.startsAt`. The page is prerendered, so it shows dashes until the browser takes over. */
export function Countdown() {
  const left = useSyncExternalStore<number | null>(subscribe, secondsLeft, () => null);

  if (left === 0) return <p className="font-heading text-xl text-maroon sm:text-2xl">The bootcamp has begun!</p>;

  const parts = [
    { label: "Days", value: left && Math.floor(left / 86400) },
    { label: "Hours", value: left && Math.floor(left / 3600) % 24 },
    { label: "Mins", value: left && Math.floor(left / 60) % 60 },
    { label: "Secs", value: left && left % 60 },
  ];

  return (
    <dl role="timer" aria-label={`Countdown to ${eventInfo.dateLabel}`} className="flex justify-center gap-1.5 sm:gap-2">
      {parts.map((p) => (
        <div key={p.label} className="flex w-14 flex-col items-center rounded-xl border border-gold-deep/60 bg-cream/95 py-1 sm:w-16 sm:py-1.5">
          <dt className="order-2 text-xs font-medium text-ink-soft">{p.label}</dt>
          <dd className="order-1 font-display text-xl leading-tight text-maroon tabular-nums sm:text-2xl">
            {p.value === null ? "--" : String(p.value).padStart(2, "0")}
          </dd>
        </div>
      ))}
    </dl>
  );
}
