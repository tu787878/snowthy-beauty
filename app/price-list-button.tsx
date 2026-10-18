"use client";

import { useEffect, useState } from "react";

export default function PriceListButton() {
  const [available, setAvailable] = useState(false);
  useEffect(() => {
    fetch("/api/price-list?info", { cache: "no-store" }).then(async (response) => {
      if (response.ok) setAvailable(Boolean((await response.json()).filename));
    }).catch(() => {});
  }, []);
  return available
    ? <a className="button button-outline" href="/api/price-list" target="_blank" rel="noopener noreferrer">Preisliste ansehen (PDF) ↗</a>
    : <p>Die Preisliste wird in Kürze veröffentlicht.</p>;
}
