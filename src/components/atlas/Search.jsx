'use client';

import { useRef, useState } from 'react';
import { Search as Lens, X } from 'lucide-react';
import { suggestions } from './catalogue';
import styles from '@/app/research/atlas.module.css';

export default function Search({ value, navigate }) {
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(-1);
  const input = useRef(null);
  const options = open ? suggestions(value) : [];
  const expanded = options.length > 0;

  function choose(option) {
    const { district, id, region, sector, type } = option;
    const map = Boolean(district || region);
    setOpen(false);
    setIndex(-1);
    navigate({ view: map ? 'map' : 'cards', region, district, id, sector, type, q: null },
      map ? 'district-map' : id ? 'entry-' + id : 'research-index');
  }

  function change(q) {
    setOpen(Boolean(q));
    setIndex(-1);
    navigate({ view: 'cards', id: null, q }, null, Boolean(value));
  }

  function handleKey(event) {
    if (event.key === 'Escape') {
      setOpen(false);
      setIndex(-1);
      event.preventDefault();
    } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      const count = suggestions(value).length;
      if (!count) return;
      event.preventDefault();
      setOpen(true);
      const next = event.key === 'ArrowDown' ? (index + 1) % count : index < 1 ? count - 1 : index - 1;
      setIndex(next);
      requestAnimationFrame(() => document.getElementById('suggestion-' + next)?.scrollIntoView({ block: 'nearest' }));
    }
  }

  return (
    <form role="search" className={styles.search}
      onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) { setOpen(false); setIndex(-1); } }}
      onSubmit={event => {
        event.preventDefault();
        if (options[index]) choose(options[index]);
        else { setOpen(false); input.current.blur(); }
      }}>
      <Lens size={20} aria-hidden="true" />
      <input ref={input} type="text" role="combobox" autoComplete="off" inputMode="search"
        aria-label="Search places, partners and research" aria-autocomplete="list"
        aria-controls="atlas-suggestions" aria-expanded={expanded}
        aria-activedescendant={expanded && index >= 0 ? 'suggestion-' + index : undefined}
        value={value} onChange={event => change(event.target.value)}
        onFocus={() => setOpen(true)} onClick={() => setOpen(true)}
        onKeyDown={handleKey} maxLength={100} placeholder="Places, partners or topics" />
      {value && <button type="button" onClick={() => { change(''); input.current.focus(); }} aria-label="Clear search"><X size={19}/></button>}
      <ul id="atlas-suggestions" role="listbox" aria-label="Search suggestions" hidden={!expanded}>
        {options.map((option, i) =>
          <li key={i} id={'suggestion-' + i} role="option" tabIndex={-1} aria-selected={index === i}
            onClick={() => choose(option)}
            onKeyDown={event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); choose(option); } }}>
            <span>{option.title}</span><span>{option.kind}</span>
          </li>
        )}
      </ul>
    </form>
  );
}
