"use client";

import { useEffect, useState } from "react";
import { defaultSiteContent, normalizeSiteContent, type SiteContent } from "@/lib/site-content";

export default function DatenschutzPage() {
  const [content, setContent] = useState<SiteContent>(defaultSiteContent);

  useEffect(() => {
    fetch("/api/site-content", { cache: "no-store" })
      .then((response) => response.ok ? response.json() : null)
      .then((value) => { if (value) setContent(normalizeSiteContent(value)); })
      .catch(() => undefined);
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = content.colorTheme;
  }, [content.colorTheme]);

  return <main className="legal-page">
    <header className="legal-header">
      <a className="brand" href="/" aria-label="Zur Startseite von Snowthy Beauty">
        <img src={content.logoImage} alt="Snowthy Beauty" />
      </a>
      <a className="header-cta" href="/">Zurück zur Startseite</a>
    </header>

    <article className="legal-content">
      <p className="eyebrow">Rechtliche Angaben</p>
      <h1>Datenschutzerklärung</h1>

      <section aria-label="Datenschutzhinweise">
        {content.privacyText.split(/\n\s*\n/).filter((block) => block.trim()).map((block, index) =>
          /^\d+\. [^\n]+$/.test(block.trim())
            ? <h2 key={index}>{block.trim()}</h2>
            : <p className="preserve-lines privacy-paragraph" key={index}>{block}</p>
        )}
      </section>
    </article>

    <footer className="legal-footer">
      <p>© 2026 Snowthy Beauty</p>
      <a href="/impressum">Impressum</a>
      <a href="/">Startseite</a>
    </footer>
  </main>;
}
