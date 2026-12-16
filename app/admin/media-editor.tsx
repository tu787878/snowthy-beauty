"use client";

import CategoryPicker from "./category-picker";
import PhotoGallery from "../photo-gallery";
import { useRef, useState, type Dispatch, type SetStateAction } from "react";
import { studioGalleryContent, defaultSiteContent, validImageSource, type GalleryPhoto, type SiteContent } from "@/lib/site-content";

async function importPhoto(file: File): Promise<string> {
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) throw new Error("Bitte ein JPG-, PNG- oder WebP-Bild auswählen.");
  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    throw new Error("Der Browser konnte dieses Foto nicht öffnen. Prüfe die Datei oder versuche es mit einer kleineren Kopie.");
  }
  const canvas = document.createElement("canvas");
  try {
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Bildverarbeitung ist nicht verfügbar.");
    // Keep transparency for formats that can contain it.
    const fallbackFormat = file.type === "image/jpeg" ? "image/jpeg" : "image/png";
    let format = "image/webp";
    let size = 1600;
    while (size >= 80) {
      const scale = Math.min(1, size / Math.max(bitmap.width, bitmap.height));
      canvas.width = Math.max(1, Math.round(bitmap.width * scale));
      canvas.height = Math.max(1, Math.round(bitmap.height * scale));
      context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      for (const quality of [0.85, 0.7, 0.5]) {
        let result = canvas.toDataURL(format, quality);
        // Browsers can silently return PNG when WebP encoding is unavailable.
        if (format === "image/webp" && !result.startsWith("data:image/webp;")) {
          format = fallbackFormat;
          if (!result.startsWith(`data:${format};`)) result = canvas.toDataURL(format, quality);
        }
        if (validImageSource(result)) return result;
        if (format === "image/png" || result.startsWith("data:image/png;")) break;
      }
      size = Math.floor(size * 0.75);
    }
    throw new Error("Dieses Foto konnte nicht ausreichend verkleinert werden. Bitte versuche es mit einer kleineren Kopie.");
  } finally {
    canvas.width = 0;
    canvas.height = 0;
    bitmap.close();
  }
}

function ImageInput({ value, onChange, label, onBusy, optional = false }: { optional?: boolean; value: string; onChange: (value: string) => void; label: string; onBusy: (busy: boolean) => void }) {
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  return <div className="image-input">
    {validImageSource(value) && <img className="admin-image-preview" src={value} alt={`${label} – Vorschau`} />}
    <details className="image-link-details"><summary>Bildlink verwenden</summary><label>{label}: Bildlink<input value={value.startsWith("data:") ? "" : value} placeholder={value.startsWith("data:") ? "Hochgeladenes Foto (Link ersetzt es)" : "https://… oder /foto.jpg"} onChange={(event) => onChange(event.target.value)} /></label></details>
    <label>{loading ? "Bild wird vorbereitet …" : "Foto vom Gerät auswählen"}<input type="file" accept="image/jpeg,image/png,image/webp" disabled={loading} onChange={async (event) => {
      const file = event.target.files?.[0];
      event.target.value = "";
      if (!file) return;
      setLoading(true); onBusy(true); setError("");
      try { onChange(await importPhoto(file)); } catch (cause) { setError(cause instanceof Error ? cause.message : "Bild konnte nicht geladen werden."); }
      finally { setLoading(false); onBusy(false); }
    }} /></label>
    {error && <p role="alert" className="admin-error">{error}</p>}
    {!(optional && !value) && !validImageSource(value) && <p className="admin-error">Bitte ein Foto auswählen oder einen gültigen HTTPS-Bildlink eingeben.</p>}
  </div>;
}

type MediaEditorProps = { content: SiteContent; setContent: Dispatch<SetStateAction<SiteContent>>; onBusy: (busy: boolean) => void };

export default function MediaEditor(props: MediaEditorProps & { panel: string }) {
  const setStudio: Dispatch<SetStateAction<SiteContent>> = (update) => props.setContent((current) => {
    const projected = studioGalleryContent(current);
    const next = typeof update === "function" ? update(projected) : update;
    return { ...current,
      studioGalleryEnabled: next.galleryEnabled,
      studioGalleryTitle: next.galleryTitle,
      studioGalleryText: next.galleryText,
      studioGalleryMode: next.galleryMode,
      studioGalleryInterval: next.galleryInterval,
      studioGalleryPhotos: next.galleryPhotos,
    };
  });
  return <>
    <div hidden={props.panel !== "Galerie"} data-panel="Galerie"><GalleryMediaEditor {...props} /></div>
    <div hidden={props.panel !== "Studio-Galerie"} data-panel="Studio-Galerie">
      <GalleryMediaEditor content={studioGalleryContent(props.content)} setContent={setStudio} onBusy={props.onBusy} studio />
    </div>
    {props.panel === "Website-Bilder" && <>
    {([ ["heroImage", "Hintergrund im Startbereich", "Fotos werden für die Website automatisch verkleinert."], ["logoImage", "Logo", "Logo in Kopfzeile, Fußzeile und Impressum"], ["bookingQrImage", "Buchungs-QR-Code", "QR-Code im Terminbereich"] ] as const).map(([key, title, note]) => <section className="admin-card" key={key}>
      <p className="admin-kicker">Website-Bilder</p><h2>{title}</h2><p>{note}</p>
      <ImageInput label={title} value={props.content[key]} onChange={(value) => props.setContent((current) => ({ ...current, [key]: value }))} onBusy={props.onBusy} />
      <button type="button" className="admin-secondary" onClick={() => props.setContent((current) => ({ ...current, [key]: defaultSiteContent[key] }))}>Originalbild wiederherstellen</button>
    </section>)}
    <section className="admin-card"><p className="admin-kicker">Studio</p><h2>Studiobild</h2>
      <p>Ersetze die SB-Grafik im Studio-Bereich durch ein eigenes Foto.</p>
      <ImageInput label="Studiobild" value={props.content.studioImage} optional onChange={(studioImage) => props.setContent((current) => ({ ...current, studioImage }))} onBusy={props.onBusy} />
      {!props.content.studioImage && <p>Die originale SB-Grafik wird angezeigt.</p>}
      {props.content.studioImage && <button type="button" className="admin-secondary" onClick={() => props.setContent((current) => ({ ...current, studioImage: "" }))}>SB-Grafik wiederherstellen</button>}
    </section>
    </>}
  </>;
}

function GalleryMediaEditor({ content, setContent, onBusy, studio = false }: MediaEditorProps & { studio?: boolean }) {
  const [uploadMessage, setUploadMessage] = useState("");
  const [dragging, setDragging] = useState(false);
  const [editingPhoto, setEditingPhoto] = useState<number | null>(null);
  const [preview, setPreview] = useState(false);
  const uploading = useRef(false);
  const dropZone = useRef<HTMLDivElement>(null);
  async function uploadFiles(files: File[]) {
    if (uploading.current || dropZone.current?.closest("fieldset")?.disabled) return;
    const available = 12 - content.galleryPhotos.length;
    if (!available) { setUploadMessage("Die Galerie ist voll. Entferne zuerst ein Foto."); return; }
    uploading.current = true;
    onBusy(true);
    const added: GalleryPhoto[] = [];
    const errors: string[] = [];
    try {
      for (const [index, file] of files.slice(0, available).entries()) {
        setUploadMessage(`Foto ${index + 1} von ${Math.min(files.length, available)} wird vorbereitet …`);
        try {
          added.push({ src: await importPhoto(file), alt: file.name.replace(/\.[^.]+$/, "").replace(/[-_]/g, " "), caption: "" });
        } catch (error) { errors.push(`${file.name}: ${error instanceof Error ? error.message : "Upload fehlgeschlagen."}`); }
      }
      if (added.length) setContent((current) => ({ ...current, galleryPhotos: [...current.galleryPhotos, ...added].slice(0, 12) }));
      setUploadMessage([added.length ? `${added.length} Foto(s) hinzugefügt. Zum Übernehmen bitte speichern.` : "", files.length > available ? `Nur ${available} freie Plätze vorhanden.` : "", ...errors].filter(Boolean).join(" "));
    } finally { uploading.current = false; onBusy(false); }
  }
  return <>
    <section className="admin-card gallery-editor" id={studio ? "studio-galerie-bearbeiten" : "galerie-bearbeiten"}><p className="admin-kicker">{studio ? "Unter dem Studio-Bereich" : "Fotos & Diashow"}</p><h2>{studio ? "Studio-Fotogalerie" : "Deine Fotogalerie"} <span className="photo-count">{content.galleryPhotos.length} / 12</span></h2>
      <label className="admin-check"><input type="checkbox" checked={content.galleryEnabled} onChange={(event) => setContent((current) => ({ ...current, galleryEnabled: event.target.checked }))} />Galerie anzeigen</label>
      <label>Überschrift<input value={content.galleryTitle} onChange={(event) => setContent((current) => ({ ...current, galleryTitle: event.target.value }))} /></label>
      <div className="gallery-layout-picker" role="group" aria-label="Galerie-Darstellung">
        <button type="button" aria-pressed={content.galleryMode === "grid"} onClick={() => setContent((current) => ({ ...current, galleryMode: "grid" }))}><strong>▦ Fotoraster</strong><span>Alle Fotos auf einen Blick</span></button>
        <button type="button" aria-pressed={content.galleryMode === "slideshow"} onClick={() => setContent((current) => ({ ...current, galleryMode: "slideshow" }))}><strong>▷ Diashow</strong><span>Ein Foto nach dem anderen</span></button>
      </div><div className="admin-grid">
      {content.galleryMode === "slideshow" && <label>Sekunden pro Foto<input type="number" min={3} max={15} value={content.galleryInterval} onChange={(event) => setContent((current) => ({ ...current, galleryInterval: Number(event.target.value) }))} /></label>}</div>
      <div ref={dropZone} className={`gallery-dropzone${dragging ? " is-dragging" : ""}`} onDragOver={(event) => { event.preventDefault(); setDragging(true); }} onDragLeave={() => setDragging(false)} onDrop={(event) => { event.preventDefault(); setDragging(false); void uploadFiles(Array.from(event.dataTransfer.files)); }}>
        <strong>Fotos hierher ziehen</strong><p>Oder mehrere Fotos gleichzeitig auswählen. JPG, PNG oder WebP. Fotos werden vor dem Speichern verkleinert.</p>
        <label className="gallery-upload-button">+ Fotos auswählen<input type="file" multiple accept="image/jpeg,image/png,image/webp" disabled={content.galleryPhotos.length >= 12} onChange={(event) => { const files = Array.from(event.target.files ?? []); event.target.value = ""; if (files.length) void uploadFiles(files); }} /></label>
      </div>
      {uploadMessage && <p className="upload-status" role="status">{uploadMessage}</p>}
      {!content.galleryPhotos.length && <p className="gallery-empty">Noch keine Fotos. Lade deine ersten Arbeiten hoch, um die Galerie zu gestalten.</p>}
      {content.galleryPhotos.length > 0 && <p>Du kannst pro Foto mehrere Kategorien auswählen. Neue Kategorien legst du unter „Kategorien“ an.</p>}
      <ul className="admin-photo-list" aria-label="Galeriefotos">
        {content.galleryPhotos.map((item, index) => <li key={index}>
          <div className="admin-photo-thumbnail">
          <img src={item.src} alt={item.alt || `Foto ${index + 1}`} />
          <label className="photo-replace">Ersetzen<input type="file" accept="image/jpeg,image/png,image/webp" aria-label={`Foto ${index + 1} ersetzen`} onChange={async (event) => {
            const file = event.target.files?.[0]; event.target.value = "";
            if (!file || uploading.current) return;
            uploading.current = true; onBusy(true); setUploadMessage("Foto wird ersetzt …");
            try {
              const src = await importPhoto(file);
              setContent((current) => ({ ...current, galleryPhotos: current.galleryPhotos.map((photo, i) => i === index ? { ...photo, src } : photo) }));
              setUploadMessage("Foto ersetzt. Zum Übernehmen bitte speichern.");
            } catch (error) { setUploadMessage(error instanceof Error ? error.message : "Foto konnte nicht ersetzt werden."); }
            finally { uploading.current = false; onBusy(false); }
          }} /></label>
          <button type="button" className="photo-delete" aria-label={`Foto ${index + 1} löschen`} title="Foto löschen" onClick={() => setContent((current) => ({ ...current, galleryPhotos: current.galleryPhotos.filter((_, i) => i !== index) }))}>×</button>
          </div>
          {content.categories.length > 0 && <>
            <div className="photo-tags">
              {item.categories?.length ? item.categories.slice(0, 2).map(name =>
                <span key={name} title={name}>{name}</span>) : <small>Ohne Kategorie</small>}
              {item.categories && item.categories.length > 2 && <b>+{item.categories.length - 2}</b>}
            </div>
            <button type="button" className="category-trigger" aria-haspopup="dialog"
              aria-label={`Kategorien für Foto ${index + 1} ändern`} onClick={() => setEditingPhoto(index)}>
              {item.categories?.length ? "Kategorien ändern" : "Kategorien auswählen"}
            </button>
          </>}
        </li>)}
      </ul>
      {editingPhoto !== null && <CategoryPicker
        names={content.categories} photoNumber={editingPhoto + 1}
        initial={content.galleryPhotos[editingPhoto].categories ?? []}
        onDismiss={() => setEditingPhoto(null)}
        onApply={categories => {
          setContent(current => ({
            ...current,
            galleryPhotos: current.galleryPhotos.map((photo, i) => i === editingPhoto ? { ...photo, categories } : photo),
          }));
          setEditingPhoto(null);
        }}
      />}
      <button type="button" className="admin-secondary gallery-preview-toggle" disabled={!content.galleryPhotos.length} onClick={() => setPreview(!preview)}>{preview ? "Vorschau schließen" : "Galerie-Vorschau"}</button>
      {preview && <div className="admin-gallery-preview"><p>Vorschau · Noch nicht gespeicherte Änderungen</p><PhotoGallery content={{ ...content, galleryEnabled: true }} id={studio ? "studio-galerie-vorschau" : "galerie-vorschau"} eyebrow={studio ? "Unser Studio in Bildern" : "Ausgewählte Arbeiten"} /></div>}
    </section>
  </>;
}
