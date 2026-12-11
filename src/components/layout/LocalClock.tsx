"use client";

import { useSyncExternalStore } from "react";
import { site } from "@/config/site";

const fmt = new Intl.DateTimeFormat("en-GB", {
  timeZone: site.location.timeZone,
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
});

function subscribe(cb: () => void) {
  const id = window.setInterval(cb, 15_000);
  return () => window.clearInterval(id);
}

/** Current time in Lahore. Renders "--:--" on the server to avoid hydration drift. */
export function LocalClock({ className }: { className?: string }) {
  const time = useSyncExternalStore(
    subscribe,
    () => fmt.format(Date.now()),
    () => "--:--",
  );
  return (
    <time className={className} suppressHydrationWarning>
      {time} PKT
    </time>
  );
}
