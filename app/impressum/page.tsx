"use client";

import { useEffect, useState } from "react";
import { defaultSiteContent, normalizeSiteContent, type SiteContent } from "@/lib/site-content";

export default function ImpressumPage() {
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
      <h1>Impressum</h1>

      <section>
        <h2>Angaben zum Anbieter</h2>
        <p><strong>{content.imprintBusinessName}</strong></p>
        {content.imprintOwnerName && <p>{content.imprintOwnerName}</p>}
        <p className="preserve-lines">{content.imprintAddress}</p>
      </section>

      {(content.imprintPhone || content.imprintEmail) && <section>
        <h2>Kontakt</h2>
        {content.imprintPhone && <p>Telefon: <a href={`tel:${content.imprintPhone.replace(/\s/g, "")}`}>{content.imprintPhone}</a></p>}
        {content.imprintEmail && <p>E-Mail: <a href={`mailto:${content.imprintEmail}`}>{content.imprintEmail}</a></p>}
      </section>}

      {content.imprintVatId && <section>
        <h2>Umsatzsteuer-Identifikationsnummer</h2>
        <p>{content.imprintVatId}</p>
      </section>}

      {content.imprintResponsibleName && <section>
        <h2>Verantwortlich für den Inhalt</h2>
        <p>{content.imprintResponsibleName}</p>
      </section>}

      {content.imprintAdditionalText && <section>
        <h2>Weitere Angaben</h2>
        <p className="preserve-lines">{content.imprintAdditionalText}</p>
      </section>}

      {content.imprintDisputeText && <section>
        <h2>Verbraucherstreitbeilegung</h2>
        <p className="preserve-lines">{content.imprintDisputeText}</p>
      </section>}
    </article>

    <footer className="legal-footer">
      <p>© 2026 Snowthy Beauty</p>
      <a href="/datenschutz">Datenschutz</a>
      <a href="/">Startseite</a>
    </footer>
  </main>;
}
