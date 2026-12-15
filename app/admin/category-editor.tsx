"use client";

import { useRef, useState } from "react";
import { changeCategory, type SiteContent } from "@/lib/site-content";

type Props = { content: SiteContent; disabled: boolean; onChange: (content: SiteContent) => void };

export default function CategoryEditor({ content, disabled, onChange }: Props) {
  const input = useRef<HTMLInputElement>(null);
  const [editing, setEditing] = useState("");
  const [draft, setDraft] = useState("");
  const name = draft.trim();
  const duplicate = content.categories.some(item =>
    item !== editing && item.toLowerCase() === name.toLowerCase());
  const photos = [...content.galleryPhotos, ...content.studioGalleryPhotos];

  function edit(value: string) {
    setEditing(value);
    setDraft(value);
    input.current?.focus();
  }

  function apply() {
    if (!name || duplicate || disabled) return;
    onChange(editing
      ? changeCategory(content, editing, name)
      : { ...content, categories: [...content.categories, name] });
    edit("");
  }

  return <section className="admin-card">
    <p className="admin-kicker">Galerie &amp; Studio-Galerie</p>
    <h2>Kategorien</h2>
    <p>Beide Galerien verwenden diese Liste. Auf der Website erscheinen nur Kategorien mit Fotos.</p>
    <fieldset className="category-editor" disabled={disabled}>
      <label>{editing ? "Kategorie umbenennen" : "Neue Kategorie"}
        <input ref={input} value={draft} maxLength={48} placeholder="z. B. Maniküre"
          onChange={event => setDraft(event.target.value)}
          onKeyDown={event => {
            if (event.key === "Enter") { event.preventDefault(); apply(); }
            if (event.key === "Escape") edit("");
          }} />
      </label>
      {duplicate && <p role="alert" className="admin-error">Diese Kategorie gibt es bereits.</p>}
      <div className="photo-actions">
        <button type="button" className="admin-primary" disabled={!name || duplicate || name === editing} onClick={apply}>
          {editing ? "Umbenennen" : "Hinzufügen"}
        </button>
        {editing && <button type="button" className="admin-secondary" onClick={() => edit("")}>Abbrechen</button>}
      </div>
      <ul>
        {content.categories.map(item => {
          const count = photos.filter(photo => photo.categories?.includes(item)).length;
          return <li key={item}>
            <div><strong>{item}</strong><small>{count} {count === 1 ? "Foto" : "Fotos"}</small></div>
            <button type="button" onClick={() => edit(item)}>Bearbeiten</button>
            <button type="button" className="admin-error" onClick={() => {
              if (!window.confirm(`„${item}“ löschen? Die Fotos bleiben in den Galerien und verlieren nur diese Zuordnung.`)) return;
              onChange(changeCategory(content, item, ""));
              if (editing === item) edit("");
            }}>Löschen</button>
          </li>;
        })}
      </ul>
    </fieldset>
  </section>;
}
