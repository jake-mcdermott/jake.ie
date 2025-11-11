// components/property-prices/Footer.tsx
"use client";

import React from "react";

export default function PageFooter() {
  const [year, setYear] = React.useState<string>("");
  const [lastUpdated, setLastUpdated] = React.useState<string>("");

  React.useEffect(() => {
    const now = new Date();
    // Lock the formatting to a specific locale so it’s consistent for all users
    const formatted = new Intl.DateTimeFormat("en-IE", {
      year: "numeric",
      month: "short",
      day: "2-digit",
      timeZone: "UTC", // avoid server/client timezone drift
    }).format(now);

    setYear(String(now.getUTCFullYear()));
    setLastUpdated(formatted);
  }, []);

  return (
    <footer className="bg-black border-t border-neutral-800 px-4 py-3 text-center text-sm text-neutral-500">
      © <span suppressHydrationWarning>{year || "—"}</span> Jake McDermott &nbsp;|&nbsp;
      Last updated <span suppressHydrationWarning>{lastUpdated || "—"}</span>
    </footer>
  );
}
