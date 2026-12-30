'use client';

import { useRef, useState } from 'react';
import { ArrowRight, Search as Lens, X } from 'lucide-react';
import { collections, filterEntries, suggestions } from './catalogue';
import styles from '@/app/research/atlas.module.css';

export default function Search({ value, opening = false, navigate }) {
  const [draft, setDraft] = useState('');
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(-1);
  const input = useRef(null);
  const term = opening ? draft : value;
  const options = open ? suggestions(term) : [];
  const expanded = options.length > 0;
  const menu = opening ? 'opening-suggestions' : 'atlas-suggestions';

  function close() {
    setOpen(false);
    setIndex(-1);
  }

  function choose(option) {
    const { district, id, region, place, sector, type, q } = option;
    const map = Boolean(district || region);
    close();
    setDraft('');
    input.current.blur();
    navigate({ view: map ? 'map' : 'cards', region, district, place, id, sector, type, q },
      map ? 'atlas-location' : id ? 'entry-' + id : 'research-index');
  }

  function submit(event) {
    event.preventDefault();
    if (options[index]) return choose(options[index]);
    if (!opening) {
      close();
      input.current.blur();
      return;
    }
    if (!term.trim()) {
      input.current.focus();
      return;
    }
    const q = term.trim();
    const exact = options.find(item => item.title.toLowerCase() === q.toLowerCase());
    if (exact) return choose(exact);
    const group = collections.find(item => filterEntries({ q }, item).length);
    if (!group && options.length) return choose(options[0]);
    choose({ q, type: group?.id !== 'notes' ? group?.id : null });
  }

  function change(q) {
    setOpen(Boolean(q));
    setIndex(-1);
    if (opening) setDraft(q);
    else navigate({ view: 'cards', id: null, q }, null, Boolean(value));
  }

  function focusSearch(event) {
    setOpen(true);
    if (window.matchMedia('(pointer: coarse)').matches) {
      // Leave room for suggestions above the software keyboard.
      event.currentTarget.scrollIntoView({ block: 'start', behavior: 'instant' });
    }
  }

  function handleKey(event) {
    if (event.key === 'Escape') {
      close();
      event.preventDefault();
    } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      const count = suggestions(term).length;
      if (!count) return;
      event.preventDefault();
      setOpen(true);
      const next = event.key === 'ArrowDown' ? (index + 1) % count : index < 1 ? count - 1 : index - 1;
      setIndex(next);
      requestAnimationFrame(() => document.getElementById(menu + '-' + next)?.scrollIntoView({ block: 'nearest' }));
    }
  }

  return (
    <form action="/research" method="get" role="search" className={styles.search} onSubmit={submit}
      aria-label={opening ? 'Search all research' : 'Filter this collection'}
      onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) close(); }}>
      <Lens size={20} aria-hidden="true" />
      <input ref={input} type="text" name="q" role="combobox" autoComplete="off" inputMode="search"
        aria-label={opening ? 'Search places, partners and research' : 'Search this collection'} aria-autocomplete="list"
        aria-controls={menu} aria-expanded={expanded}
        aria-activedescendant={expanded && index >= 0 ? menu + '-' + index : undefined}
        value={term} onChange={event => change(event.target.value)}
        onFocus={focusSearch} onClick={() => setOpen(true)}
        onKeyDown={handleKey} maxLength={100} placeholder={opening ? 'Place, topic or partner' : 'Search this collection'} />
      {opening && <button type="submit" aria-label="Search"><ArrowRight size={21}/></button>}
      {!opening && term && <button type="button" onClick={() => { change(''); input.current.focus(); }} aria-label="Clear search"><X size={19}/></button>}
      <ul id={menu} role="listbox" aria-label="Search suggestions" hidden={!expanded}>
        {options.map((option, i) =>
          <li key={i} id={menu + '-' + i} role="option" tabIndex={-1} aria-selected={index === i}
            onMouseDown={event => event.preventDefault()}
            onClick={() => choose(option)}
            onKeyDown={event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); choose(option); } }}>
            <span>{option.title}</span><span>{option.kind}</span>
          </li>
        )}
      </ul>
    </form>
  );
}
