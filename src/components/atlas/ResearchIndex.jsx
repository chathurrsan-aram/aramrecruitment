'use client';

import Link from 'next/link';
import { ArrowRight, ArrowUp, ArrowUpRight, ChevronDown, Plus } from 'lucide-react';
import { macroClosingBlock, macroIntroText } from '@/data/insights';
import { areas, topics, collections, filterEntries, entryTitle, entryPlace, entryAreas, sectorNames } from './catalogue';
import Search from './Search';
import styles from '@/app/research/atlas.module.css';

const monthYear = new Intl.DateTimeFormat('en-GB', { month: 'short', year: 'numeric', timeZone: 'UTC' });
const entryTypes = { observation: 'Field observation', article: 'Article', research: 'Research note' };

function Filter({ label, items, value, onChange }) {
  return (
    <label className={styles.select} data-set={Boolean(value)}>
      <span className="sr-only">Filter by {label}</span>
      <select value={value || ''} onChange={event => onChange(event.target.value)}>
        <option value="">All {label}s</option>
        {items.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
      </select>
      <ChevronDown size={17} aria-hidden="true" />
    </label>
  );
}

function Paragraphs({ text }) {
  return text.split('\n\n').map((paragraph, index) => <p key={index}>{paragraph}</p>);
}

function Entry({ entry, area, expanded, navigate }) {
  const { id, type, source } = entry;
  const date = entry.date && monthYear.format(new Date(entry.date));
  const metadata = type === 'macro' ? sectorNames(entry) : entryPlace(entry);
  const locations = expanded ? entryAreas(entry, area) : [];

  function toggle(event) {
    const button = event.currentTarget;
    navigate({ view: 'cards', id: expanded ? null : id });
    if (!expanded) requestAnimationFrame(() => button.scrollIntoView({ block: 'nearest' }));
  }

  return (
    <li id={'entry-' + id} tabIndex={-1} className={styles.entry}>
      <h3>
        <button type="button" aria-expanded={expanded} aria-controls={'detail-' + id} onClick={toggle}>
          <span className={styles.meta}>{metadata}</span>
          <span className={styles.name}>{entryTitle(entry)}</span>
          {date && <time dateTime={entry.date}>{date}</time>}
          <Plus className={styles.toggle} size={25} strokeWidth={1.5} aria-hidden="true" />
        </button>
      </h3>
      <div id={'detail-' + id} className={styles.detail} hidden={!expanded}>
        {expanded &&
          <div className={styles.reveal}>
            {entry.oneLiner && <p className={styles.oneLiner}>{entry.oneLiner}</p>}
            <Paragraphs text={entry.fullText || entry.summary || entry.description} />
            {type !== 'macro' &&
              <p className={styles.sectors}>{entryTypes[type] && entryTypes[type] + ' · '}{sectorNames(entry)}</p>
            }
            {source === 'substack' && <Link className="text-link" href="/research/insights">Read the essay <ArrowRight size={18} /></Link>}
            {entry.activity && <Link className="text-link" href={entry.activity.href}>{entry.activity.label} <ArrowRight size={17}/></Link>}
            {entry.website && <a className="text-link" href={entry.website}>Visit {entry.name} <ArrowUpRight size={17}/></a>}
            {locations.map(region =>
              <button key={region.id} type="button" className="text-link"
                onClick={() => navigate({ view: 'map', region: region.id, district: null, id: null, q: null, sector: null }, 'district-map')}>
                {locations.length > 1 ? region.name + ' on the map' : 'See the region on the map'} <ArrowUp size={17} />
              </button>
            )}
          </div>
        }
      </div>
    </li>
  );
}

export default function ResearchIndex({ state, navigate }) {
  const { area, group, topic, entryId, q } = state;
  const macro = group.id === 'macro';
  const matches = collections.map(item => ({ group: item, entries: filterEntries(state, item) }));
  const filtered = matches.find(item => item.group === group).entries;
  const hasFilters = Boolean(q || topic || (!macro && area));
  const change = fields => navigate({ view: 'cards', id: null, ...fields });
  const reset = () => change({ q: null, sector: null, region: null, district: null });

  return (
    <section className={'wrap ' + styles.index} aria-label="Research index" id="research-index" tabIndex={-1}>
      <div className={styles.indexHead}>
        <h2 className="title">Research index</h2>
        <Search value={q} navigate={navigate} />
      </div>
      <div className={styles.tabs} role="group" aria-label="Research collections">
        {matches.map(({ group: item, entries }) =>
          <button key={item.id} type="button" aria-pressed={group === item}
            onClick={() => change({ type: item.id === 'notes' ? null : item.id })}>
            {item.name}<sup>{entries.length}</sup>
          </button>
        )}
      </div>
      <div className={styles.filters}>
        <Filter label="sector" items={topics} value={topic?.id} onChange={sector => change({ sector })} />
        {!macro && <Filter label="region" items={areas} value={area?.id}
          onChange={region => change({ region, district: null })} />}
        {hasFilters && <button type="button" className={styles.reset} onClick={reset}>Clear filters</button>}
        {hasFilters && <span aria-hidden="true" className={styles.resultCount}>{filtered.length} {filtered.length === 1 ? 'match' : 'matches'}</span>}
        <button type="button" className={styles.return} onClick={() => navigate({ view: 'map', id: null }, 'district-map')}>Map <ArrowUp size={17}/></button>
      </div>
      <p className="sr-only" role="status">{filtered.length} {filtered.length === 1 ? 'result' : 'results'} in {group.name}</p>
      {macro && <p className={styles.context}>{macroIntroText}</p>}
      <ul className={styles.entries}>
        {filtered.map(entry => <Entry key={entry.id} entry={entry} area={area} expanded={entryId === entry.id} navigate={navigate} />)}
      </ul>
      {!filtered.length &&
        <div className={styles.empty}>
          <p>No matching results in {group.name.toLowerCase()}.</p>
          <button type="button" className="text-link" onClick={reset}>See all {group.name.toLowerCase()}</button>
        </div>
      }
      {macro && filtered.length > 0 &&
        <div className={styles.context}>
          <h3>{macroClosingBlock.title}</h3>
          <Paragraphs text={macroClosingBlock.fullText} />
          <a className="text-link" href="mailto:hello@aram.org.uk">Write to our team <ArrowUpRight size={17}/></a>
        </div>
      }
    </section>
  );
}
