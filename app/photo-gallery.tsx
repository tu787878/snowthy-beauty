"use client";

import { useEffect, useState } from "react";
import { galleryCategories, type SiteContent } from "@/lib/site-content";

export default function PhotoGallery({ content, id = "galerie", eyebrow = "Ausgewählte Arbeiten" }: { content: SiteContent; id?: string; eyebrow?: string }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(true);
  const [filter, setFilter] = useState("");
  const categories = galleryCategories(content.galleryPhotos);
  const selected = categories.includes(filter) ? filter : "";
  const photos = selected
    ? content.galleryPhotos.filter(photo => photo.categories?.includes(selected))
    : content.galleryPhotos;
  const active = index % Math.max(1, photos.length);
  const slideshow = content.galleryMode === "slideshow";
  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);
  useEffect(() => {
    if (!content.galleryEnabled || !slideshow || photos.length < 2 || paused || hovered || focused || reducedMotion) return;
    const timer = window.setInterval(() => setIndex((value) => (value + 1) % photos.length), content.galleryInterval * 1000);
    return () => window.clearInterval(timer);
  }, [content.galleryEnabled, slideshow, selected, photos.length, content.galleryInterval, paused, hovered, focused, reducedMotion]);
  if (!content.galleryEnabled || !photos.length) return null;
  return <section className="gallery" id={id} aria-label="Fotogalerie">
    <div className="gallery-heading"><div><p className="eyebrow">{eyebrow}</p><h2>{content.galleryTitle}</h2></div><p>{content.galleryText}</p></div>
    {categories.length > 0 && <div className="gallery-filters" role="group" aria-label="Nach Kategorie filtern">
      {["", ...categories].map(category => <button
        key={category}
        type="button"
        aria-pressed={selected === category}
        onClick={() => { setFilter(category); setIndex(0); }}
      >{category || "Alle Fotos"}</button>)}
    </div>}
    <div className={slideshow ? "photo-slideshow" : `photo-grid${photos.length === 1 ? " single-photo" : ""}`} onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)} onFocus={() => setFocused(true)} onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false); }}>
      {(slideshow ? [photos[active]] : photos).map((photo, photoIndex) => <figure key={slideshow ? active : photoIndex}>
        <img src={photo.src} alt={photo.alt} loading="lazy" />
        {photo.caption && <figcaption>{photo.caption}</figcaption>}
      </figure>)}
      {slideshow && photos.length > 1 && <div className="slideshow-controls">
        <button type="button" aria-label="Vorheriges Foto" onClick={() => setIndex((active + photos.length - 1) % photos.length)}>←</button>
        <span aria-live={paused || focused || reducedMotion ? "polite" : "off"}>{active + 1} / {photos.length}</span>
        <button type="button" aria-label="Nächstes Foto" onClick={() => setIndex((active + 1) % photos.length)}>→</button>
        {!reducedMotion && <button type="button" onClick={() => setPaused(!paused)}>{paused ? "Abspielen" : "Pause"}</button>}
      </div>}
    </div>
  </section>;
}
