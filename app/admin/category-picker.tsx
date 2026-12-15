"use client";

import { useEffect, useRef, useState } from "react";

type Props = {
  names: string[];
  initial: string[];
  photoNumber: number;
  onDismiss: () => void;
  onApply: (categories: string[]) => void;
};

export default function CategoryPicker({ names, initial, photoNumber, onDismiss, onApply }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const [selected, setSelected] = useState(initial);
  const [query, setQuery] = useState("");
  const search = query.trim().toLowerCase();
  const matches = names.filter(name => name.toLowerCase().includes(search));

  useEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  function close(apply = false) {
    ref.current?.close();
    if (apply) onApply(selected);
    else onDismiss();
  }

  return <dialog ref={ref} className="category-picker" aria-labelledby="category-title"
    onCancel={event => { event.preventDefault(); close(); }}
    onClick={event => { if (event.target === event.currentTarget) close(); }}>
    <div className="picker-body">
      <div className="picker-heading">
        <div>
          <p className="admin-kicker">Foto {photoNumber}</p>
          <h3 id="category-title">Kategorien auswählen</h3>
        </div>
        <button type="button" aria-label="Schließen" onClick={() => close()}>×</button>
      </div>
      <input type="search" aria-label="Kategorie suchen" placeholder="Kategorie suchen …"
        value={query} onChange={event => setQuery(event.target.value)}
        onKeyDown={event => { if (event.key === "Enter") event.preventDefault(); }} />
      <div className="picker-options" data-scrollable={names.length > 5}>
        {matches.map(name => <label key={name}>
          <input type="checkbox" checked={selected.includes(name)}
            onChange={() => setSelected(current => current.includes(name)
              ? current.filter(value => value !== name) : [...current, name])} />
          {name}
        </label>)}
        {!matches.length && <p role="status">Keine Kategorie gefunden.</p>}
      </div>
      <div className="picker-actions">
        <span aria-live="polite">{selected.length} ausgewählt</span>
        <button type="button" className="admin-primary" onClick={() => close(true)}>Übernehmen</button>
      </div>
    </div>
  </dialog>;
}
