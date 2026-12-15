"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import PriceListEditor from "./price-list-editor";
import CategoryEditor from "./category-editor";
import MediaEditor from "./media-editor";
import { validImageSource, colorPresets, defaultSiteContent, normalizeSiteContent, type SiteContent } from "@/lib/site-content";

export default function AdminEditor({ initiallyAuthenticated }: { initiallyAuthenticated: boolean }) {
  const [panel, setPanel] = useState("Galerie");
  const viewport = useRef<HTMLDivElement>(null);
  function openPanel(name: string) {
    setPanel(name);
    viewport.current?.scrollTo(0, 0);
  }

  const [authenticated, setAuthenticated] = useState(initiallyAuthenticated);
  const [content, setContent] = useState<SiteContent>(defaultSiteContent);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [uploads, setUploads] = useState(0);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    fetch("/api/site-content", { cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) throw new Error("Inhalte konnten nicht geladen werden.");
        setContent(normalizeSiteContent(await response.json()));
        setLoaded(true);
      })
      .catch((error) => setMessage(error.message));
  }, [authenticated]);

  async function login(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    const data = new FormData(event.currentTarget);
    const response = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username: data.get("username"), password: data.get("password") }),
    });
    const result = await response.json() as { error?: string };
    setBusy(false);
    if (!response.ok) return setMessage(result.error || "Anmeldung fehlgeschlagen.");
    setAuthenticated(true);
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!loaded || uploads || busy) return;
    // Reveal the relevant panel before the browser focuses an invalid field.
    const invalid = event.currentTarget.querySelector<HTMLInputElement>("input:invalid, textarea:invalid");
    if (invalid) {
      const name = invalid.closest<HTMLElement>("[data-panel]")?.dataset.panel;
      if (name) openPanel(name);
      requestAnimationFrame(() => invalid.reportValidity());
      return;
    }
    if (!validImageSource(content.logoImage) || !validImageSource(content.bookingQrImage) || (content.studioImage && !validImageSource(content.studioImage)) || !validImageSource(content.heroImage) || [...content.galleryPhotos, ...content.studioGalleryPhotos].some((photo) => !validImageSource(photo.src))) {
      openPanel("Website-Bilder");
      return setMessage("Bitte gültige Bilder auswählen oder leere Fotos entfernen.");
    }
    setBusy(true);
    setMessage("");
    try {
    const response = await fetch("/api/site-content", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(content),
    });
    const result = await response.json() as SiteContent & { error?: string };
    setBusy(false);
    if (response.status === 401) {
      setAuthenticated(false);
      return setMessage("Deine Sitzung ist abgelaufen. Bitte erneut anmelden.");
    }
    if (!response.ok) return setMessage(result.error || "Speichern fehlgeschlagen.");
    setContent(normalizeSiteContent(result));
    setMessage("Gespeichert. Die Änderungen sind jetzt auf der Website sichtbar.");
    } catch { setMessage("Speichern fehlgeschlagen. Bitte erneut versuchen."); } finally { setBusy(false); }
  }

  function field(key: keyof SiteContent, value: string) {
    setContent((current) => ({ ...current, [key]: value }));
  }

  async function logout() {
    await fetch("/api/admin/logout", { method: "POST" });
    setAuthenticated(false);
    setLoaded(false);
    setMessage("");
  }

  if (!authenticated) {
    return <main className="admin-shell admin-login">
      <form className="admin-card" onSubmit={login}>
        <img src={content.logoImage} alt="Snowthy Beauty" />
        <p className="admin-kicker">Geschützter Bereich</p>
        <h1>Website bearbeiten</h1>
        <label>Benutzername<input name="username" autoComplete="username" required /></label>
        <label>Passwort<input name="password" type="password" autoComplete="current-password" required /></label>
        <button className="admin-primary" disabled={busy}>{busy ? "Anmelden …" : "Anmelden"}</button>
        {message && <p className="admin-message admin-error" role="alert">{message}</p>}
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
        <a href="/">← Zur Website</a>
      </form>
    </main>;
  }

  const textFields: Array<[keyof SiteContent, string]> = [
    ["heroEyebrow", "Kleine Zeile"], ["heroTitle", "Hauptüberschrift"], ["heroAccent", "Schriftzug"], ["heroLead", "Unterzeile"],
    ["introEyebrow", "Kleine Zeile"], ["introTitle", "Überschrift"], ["introAccent", "Schriftzug"],
    ["servicesEyebrow", "Kleine Zeile"], ["servicesTitle", "Überschrift"], ["servicesAccent", "Schriftzug"],
    ["studioEyebrow", "Kleine Zeile"], ["studioTitle", "Überschrift"], ["studioAccent", "Schriftzug"],
    ["bookingEyebrow", "Kleine Zeile"], ["bookingTitle", "Überschrift"], ["bookingAccent", "Schriftzug"],
  ];
  const groups = [
    ["Startbereich", textFields.slice(0, 4)], ["Willkommen", textFields.slice(4, 7)], ["Leistungen", textFields.slice(7, 10)],
    ["Studio", textFields.slice(10, 13)], ["Termin", textFields.slice(13, 16)],
  ] as const;

  const mediaPanels = ["Galerie", "Studio-Galerie", "Website-Bilder"];
  const panels = ["Galerie", "Studio-Galerie", "Kategorien", "Website-Bilder", "Preisliste", "Design", ...groups.map(([name]) => name), "Impressum", "Datenschutz"];

  return <main className="admin-shell admin-dashboard">
    <header className="admin-header">
      <div><p className="admin-kicker">Snowthy Beauty</p><h1>Website bearbeiten</h1></div>
      <div><a className="admin-secondary" href="/" target="_blank">Website ansehen ↗</a><button className="admin-secondary" onClick={logout}>Abmelden</button></div>
    </header>
    <nav className="admin-sidebar" aria-label="Website bearbeiten">
      {panels.map(name => <button key={name} type="button" aria-current={panel === name ? "page" : undefined}
        onClick={() => openPanel(name)}>{name}</button>)}
    </nav>
    <form className="admin-editor" noValidate onSubmit={save} onChange={() => setMessage("")}>
      <div className="admin-viewport" ref={viewport}>
      <div hidden={panel !== "Kategorien"}>
        <CategoryEditor content={content} disabled={!loaded || busy || uploads > 0}
          onChange={next => { setContent(next); setMessage("Zum Veröffentlichen bitte Änderungen speichern."); }} />
      </div>
      <div hidden={panel !== "Preisliste"}><PriceListEditor /></div>
      <fieldset hidden={!mediaPanels.includes(panel)} className="media-editor-fields" disabled={!loaded || busy || uploads > 0}><MediaEditor panel={panel} content={content} setContent={setContent} onBusy={(value) => setUploads((count) => count + (value ? 1 : -1))} /></fieldset>
      <section hidden={panel !== "Design"} className="admin-card admin-color">
        <div className="palette-panel-heading"><p className="admin-kicker">Design</p><span>Farbwelt auswählen</span><p>Wähle eine Farbwelt oder erstelle automatisch eine passende Palette aus deiner Lieblingsfarbe.</p></div>
        <div className="admin-palette-list" role="radiogroup" aria-label="Farbwelt auswählen">
          <label className={`custom-color${content.colorTheme === "custom" ? " is-active" : ""}`}>
            <span className="custom-color-preview" style={{ background: content.primaryColor }}>
              <input type="color" value={content.primaryColor} onChange={(event) => setContent((current) => ({ ...current, colorTheme: "custom", primaryColor: event.target.value.toUpperCase() }))} aria-label="Eigene Primärfarbe auswählen" />
            </span>
            <span><strong>Eigene Primärfarbe</strong><small>Palette wird automatisch erzeugt</small></span>
            <code>{content.primaryColor}</code>
          </label>
          {colorPresets.map((preset) => <button
            type="button"
            role="radio"
            aria-checked={content.colorTheme === preset.id}
            className={`palette-option${content.colorTheme === preset.id ? " is-active" : ""}`}
            key={preset.name}
            onClick={() => setContent((current) => ({ ...current, colorTheme: preset.id, primaryColor: preset.primary }))}
          >
            <span className="palette-swatches" aria-hidden="true">{preset.colors.map((color) => <i key={color} style={{ background: color }} />)}</span>
            <span><strong>{preset.name}</strong><small>{preset.note}</small></span>
            <em aria-hidden="true">{content.colorTheme === preset.id ? "✓" : ""}</em>
          </button>)}
        </div>
      </section>

      {groups.map(([title, fields]) => <section hidden={panel !== title} data-panel={title} className="admin-card" key={title}>
        <p className="admin-kicker">Seitentext</p><h2>{title}</h2>
        <div className="admin-grid">{fields.map(([key, label]) => <label key={key}>{label}<input value={String(content[key])} onChange={(event) => field(key, event.target.value)} /></label>)}</div>
        {title === "Willkommen" && content.introParagraphs.map((paragraph, index) => <label key={index}>Absatz {index + 1}<textarea rows={4} value={paragraph} onChange={(event) => setContent((current) => ({ ...current, introParagraphs: current.introParagraphs.map((item, itemIndex) => itemIndex === index ? event.target.value : item) }))} /></label>)}
        {title === "Studio" && <label>Beschreibung<textarea rows={5} value={content.studioText} onChange={(event) => field("studioText", event.target.value)} /></label>}
        {title === "Termin" && <>
          <label>Beschreibung<textarea rows={4} value={content.bookingText} onChange={(event) => field("bookingText", event.target.value)} /></label>
          <div className="admin-grid"><label>Planity-Buchungslink<input type="url" value={content.bookingUrl} onChange={(event) => field("bookingUrl", event.target.value)} /></label><label>Adresse<input value={content.address} onChange={(event) => field("address", event.target.value)} /></label></div>
          <h3 className="admin-subheading">Öffnungszeiten</h3>
          <div className="admin-hours">{content.openingHours.map((entry, index) => <div key={index}><label>Tag<input value={entry.day} onChange={(event) => setContent((current) => ({ ...current, openingHours: current.openingHours.map((item, itemIndex) => itemIndex === index ? { ...item, day: event.target.value } : item) }))} /></label><label>Zeit oder „Geschlossen“<input value={entry.hours} onChange={(event) => setContent((current) => ({ ...current, openingHours: current.openingHours.map((item, itemIndex) => itemIndex === index ? { ...item, hours: event.target.value } : item) }))} /></label></div>)}</div>
        </>}
      </section>)}
      <section hidden={panel !== "Leistungen"} data-panel="Leistungen" className="admin-card">
        <p className="admin-kicker">Angebot</p><h2>Leistungen</h2>
        {content.services.map((service, index) => <fieldset key={index}><legend>{String(index + 1).padStart(2, "0")}</legend><label>Titel<input value={service.title} onChange={(event) => setContent((current) => ({ ...current, services: current.services.map((item, itemIndex) => itemIndex === index ? { ...item, title: event.target.value } : item) }))} /></label><label>Beschreibung<textarea rows={3} value={service.text} onChange={(event) => setContent((current) => ({ ...current, services: current.services.map((item, itemIndex) => itemIndex === index ? { ...item, text: event.target.value } : item) }))} /></label></fieldset>)}
      </section>
      <section hidden={panel !== "Impressum"} data-panel="Impressum" className="admin-card">
        <p className="admin-kicker">Rechtliches</p><h2>Impressum</h2>
        <p>Bitte ergänze insbesondere deinen vollständigen Namen sowie eine direkte E-Mail-Adresse und Telefonnummer. Leere optionale Felder werden auf der Impressum-Seite nicht angezeigt.</p>
        <div className="admin-grid">
          <label>Geschäftsname<input value={content.imprintBusinessName} onChange={(event) => field("imprintBusinessName", event.target.value)} /></label>
          <label>Vollständiger Name der Inhaberin<input value={content.imprintOwnerName} onChange={(event) => field("imprintOwnerName", event.target.value)} /></label>
        </div>
        <label>Ladungsfähige Anschrift<textarea rows={4} value={content.imprintAddress} onChange={(event) => field("imprintAddress", event.target.value)} /></label>
        <div className="admin-grid">
          <label>Telefon<input type="tel" value={content.imprintPhone} onChange={(event) => field("imprintPhone", event.target.value)} /></label>
          <label>E-Mail<input type="email" value={content.imprintEmail} onChange={(event) => field("imprintEmail", event.target.value)} /></label>
          <label>USt-IdNr. (optional)<input value={content.imprintVatId} onChange={(event) => field("imprintVatId", event.target.value)} /></label>
          <label>Inhaltlich verantwortlich (optional)<input value={content.imprintResponsibleName} onChange={(event) => field("imprintResponsibleName", event.target.value)} /></label>
        </div>
        <label>Weitere Angaben (optional)<textarea rows={4} value={content.imprintAdditionalText} onChange={(event) => field("imprintAdditionalText", event.target.value)} /></label>
        <label>Verbraucherstreitbeilegung<textarea rows={4} value={content.imprintDisputeText} onChange={(event) => field("imprintDisputeText", event.target.value)} /></label>
      </section>
      <section hidden={panel !== "Datenschutz"} data-panel="Datenschutz" className="admin-card">
        <p className="admin-kicker">Rechtliches</p><h2>Datenschutzerklärung</h2>
        <p>Der Beispieltext ist ein Entwurf. Bitte ersetze alle Angaben in eckigen Klammern und prüfe die Angaben zu Hosting, Planity und Google Fonts vor Veröffentlichung.</p>
        <p>Der Text wird genau so übernommen. Nummerierte Überschriften bitte in eine eigene Zeile setzen und Absätze durch eine Leerzeile trennen. Kontaktdaten hier ebenfalls aktualisieren, wenn du das Impressum änderst.</p>
        <label>Datenschutzerklärung<textarea rows={24} value={content.privacyText} disabled={!loaded || busy} onChange={(event) => field("privacyText", event.target.value)} /></label>
        <a className="admin-secondary" href="/datenschutz" target="_blank" rel="noreferrer">Gespeicherte Datenschutzerklärung ansehen ↗</a>
      </section>
      </div>
      <div className="admin-savebar"><p role="status" className={message.includes("Gespeichert") ? "admin-message" : "admin-message admin-error"}>{message}</p><button className="admin-primary" disabled={busy || !loaded || uploads > 0}>{busy ? "Speichern …" : "Änderungen speichern"}</button></div>
    </form>
  </main>;
}
