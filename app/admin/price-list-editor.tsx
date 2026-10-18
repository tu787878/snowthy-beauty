"use client";

import { useEffect, useState } from "react";
import { MAX_PDF_BYTES } from "@/lib/price-list";

export default function PriceListEditor() {
  const [filename, setFilename] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    fetch("/api/price-list?info", { cache: "no-store" }).then(async (response) => {
      if (!response.ok) throw new Error();
      const info = await response.json();
      setFilename(info.filename);
    }).catch(() => setMessage("Preisliste konnte nicht geladen werden. Bitte Seite neu laden."));
  }, []);
  return <section className="admin-card">
    <p className="admin-kicker">Preise</p><h2>Preisliste als PDF</h2>
    <p>Lade deine Preisliste hoch. Die PDF ist direkt nach dem Upload auf der Website verfügbar. Ein neuer Upload ersetzt die bisherige Datei.</p>
    {filename && <p className="price-file"><strong>{filename}</strong> <a href="/api/price-list" target="_blank" rel="noopener noreferrer">PDF ansehen ↗</a></p>}
    <label>{busy ? "PDF wird hochgeladen …" : filename ? "PDF ersetzen (max. 5 MB)" : "PDF hochladen (max. 5 MB)"}<input type="file" accept="application/pdf,.pdf" disabled={busy} onChange={async (event) => {
      const file = event.target.files?.[0];
      event.target.value = "";
      if (!file) return;
      if (file.size > MAX_PDF_BYTES) { setMessage("Die PDF darf maximal 5 MB groß sein."); return; }
      setBusy(true); setMessage("");
      try {
        const response = await fetch("/api/price-list", { method: "PUT", headers: { "Content-Type": "application/pdf", "X-File-Name": encodeURIComponent(file.name) }, body: file });
        const result = await response.json();
        if (!response.ok) throw new Error(result.error || "Upload fehlgeschlagen.");
        setFilename(result.filename);
        setMessage("Gespeichert. Die Preisliste ist jetzt auf der Website verfügbar.");
      } catch (error) { setMessage(error instanceof Error ? error.message : "Upload fehlgeschlagen."); }
      finally { setBusy(false); }
    }} /></label>
    {message && <p role="status">{message}</p>}
  </section>;
}
