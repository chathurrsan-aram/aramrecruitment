'use client';

import Link from 'next/link';
import { ArrowRight, ArrowUp, ArrowUpRight, ChevronDown, Plus } from 'lucide-react';
import { macroClosingBlock, macroIntroText } from '@/data/insights';
import { partners } from '@/data/partners';
import { topics, collections, introductions, filterEntries, entryTitle, entryPlace, entryLocations, sectorNames } from './catalogue';
import Search from './Search';
import styles from '@/app/research/atlas.module.css';

// Some versions of WebKit abbreviate September differently from Node.
const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sept', 'Oct', 'Nov', 'Dec'];
function monthYear(date) {
  const [year, month] = date.split('-');
  return months[Number(month) - 1] + ' ' + year;
}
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
  const date = entry.date && monthYear(entry.date);
  const fieldNote = type && type !== 'macro';
  const metadata = fieldNote ? topics.find(item => item.id === entry.sectors[0])?.name :
    type === 'macro' ? sectorNames(entry) : entryPlace(entry);
  const locations = expanded ? entryLocations(entry, area) : [];
  const partner = expanded && entry.partners?.length === 1 && partners.find(item => item.id === entry.partners[0]);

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
          {fieldNote && <span className={styles.origin}>{entryPlace(entry)}</span>}
          {type === 'macro' && date && <time className={styles.origin} dateTime={entry.date}>{date}</time>}
          <Plus className={styles.toggle} size={25} strokeWidth={1.5} aria-hidden="true" />
        </button>
      </h3>
      <div id={'detail-' + id} className={styles.detail} hidden={!expanded}>
        {expanded &&
          <div className={styles.reveal}>
            {entry.oneLiner && <p className={styles.oneLiner}>{entry.oneLiner}</p>}
            <Paragraphs text={entry.fullText || entry.summary || entry.description} />
            {type !== 'macro' &&
              <p className={styles.sectors}>
                {date && <time dateTime={entry.date}>{date} · </time>}
                {entryTypes[type] && entryTypes[type] + ' · '}{sectorNames(entry)}
              </p>
            }
            {['i-007', 'i-012', 'i-014'].includes(id) &&
              <Link className="text-link" href="/initiatives/virtual-mentorship">How mentoring works <ArrowRight size={18} /></Link>}
            {source === 'substack' && <Link className="text-link" href="/research/insights">Read the essay <ArrowRight size={18} /></Link>}
            {entry.activity && <Link className="text-link" href={entry.activity.href}>{entry.activity.label} <ArrowRight size={17}/></Link>}
            {entry.website && <a className="text-link" href={entry.website}>Visit {entry.name} <ArrowUpRight size={17}/></a>}
            {partner && (
              <button type="button" className="text-link"
                onClick={() => navigate({ view: 'cards', type: 'partners', district: null, region: null, id: partner.id, q: null, sector: null }, 'entry-' + partner.id)}>
                Meet {partner.name} <ArrowRight size={17} />
              </button>
            )}
            {locations.map(({ name, district, place, region }) =>
              <button key={name} type="button" className="text-link"
                onClick={() => navigate({ view: 'map', region, district, place, type: null, id: null, q: null, sector: null }, 'atlas-location')}>
                {name} on the map <ArrowUp size={17} />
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
  const filtered = filterEntries(state, group);
  const other = !filtered.length && collections.find(item => item !== group && filterEntries(state, item).length);
  const hasFilters = Boolean(q || topic || (!macro && area));
  const preview = state.view === 'map' && !hasFilters && group.id === 'notes' && !entryId;
  const shown = preview ? introductions : filtered;
  const change = fields => navigate({ view: 'cards', id: null, ...fields });
  const reset = () => change({ q: null, sector: null, region: null, district: null });

  return (
    <section className={'wrap ' + styles.index} aria-label="Research index" id="research-index" tabIndex={-1}>
      <div className={styles.indexHead}>
        <h2 className="title">Read by topic</h2>
        <Search value={q} navigate={navigate} />
      </div>
      <div className={styles.tools}>
        <div className={styles.tabs} role="group" aria-label="Research collections">
          {collections.map(item =>
            <button key={item.id} type="button" aria-pressed={group === item}
              onClick={() => change({ type: item.id === 'notes' ? null : item.id })}>
              {item.name}
            </button>
          )}
        </div>
        <Filter label="topic" items={topics} value={topic?.id} onChange={sector => change({ sector })} />
      </div>
      {hasFilters &&
        <div className={styles.filters}>
          <span aria-hidden="true" className={styles.resultCount}>
            {filtered.length} {filtered.length === 1 ? 'match' : 'matches'}
            {!macro && area && ' in ' + area.name}
          </span>
          <button type="button" className={styles.reset} onClick={reset}>Clear filters</button>
        </div>
      }
      <p className="sr-only" role="status">Showing {shown.length} of {filtered.length} in {group.name}</p>
      {macro && <p className={styles.context}>{macroIntroText}</p>}
      <ul className={styles.entries} key={group.id}>
        {shown.map(entry => <Entry key={entry.id} entry={entry} area={area} expanded={entryId === entry.id} navigate={navigate} />)}
      </ul>
      {!filtered.length &&
        <div className={styles.empty}>
          <p>No matching results in {group.name.toLowerCase()}.</p>
          {other ?
            <button type="button" className="text-link" onClick={() => change({ type: other.id })}>
              See matches in {other.name.toLowerCase()} <ArrowRight size={18} />
            </button> :
            <button type="button" className="text-link" onClick={reset}>See all {group.name.toLowerCase()}</button>
          }
        </div>
      }
      {macro && filtered.length > 0 &&
        <div className={styles.context}>
          <h3>{macroClosingBlock.title}</h3>
          <Paragraphs text={macroClosingBlock.fullText} />
          <a className="text-link" href="mailto:hello@aram.org.uk">Write to our team <ArrowUpRight size={17}/></a>
        </div>
      }
      <div className={styles.tail}>
        {shown.length < filtered.length &&
          <Link className="text-link" prefetch={false} href="/research?view=cards#research-index"
            onNavigate={event => {
              event.preventDefault();
              navigate({ view: 'cards' }, 'entry-' + filtered[shown.length].id);
            }}>
            All {filtered.length} field notes <ArrowRight size={18}/>
          </Link>
        }
        <button type="button" className={styles.return} onClick={() => navigate({ view: 'map', id: null }, 'district-map')}>Back to the map <ArrowUp size={17}/></button>
      </div>
    </section>
  );
}
