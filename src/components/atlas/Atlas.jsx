'use client';

import { Suspense, useEffect, useLayoutEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useInView } from 'motion/react';
import { useSearchParams } from 'next/navigation';
import { ArrowDown, ArrowLeft, ArrowRight, ChevronDown, ChevronRight } from 'lucide-react';
import SriLankaMap, { ProjectStatus } from '@/components/ui/sri-lanka-map';
import { districts } from '@/components/ui/map-utils';
import { districtProjects } from '@/data/districtProjects';
import { areas, collections, entryTitle, selection, townsFor } from './catalogue';
import ResearchOpening from './ResearchOpening';
import FeaturedEssay from './FeaturedEssay';
import ResearchIndex from './ResearchIndex';
import styles from '@/app/research/atlas.module.css';

// Link each place to something that actually happened there. A district can
// have a partner or a project story even when it has no separate field note.
const byPlace = {
  northern: 'i-014', eastern: 'i-008', 'hill-country': 'i-002',
  JA: 'i-007', KL: 'serendip', VA: 'i-016', MP: 'i-014', TC: 'hope',
  BC: 'i-008', AP: 'herman', NW: 'i-001', BD: 'i-004',
};

const byTown = {
  Maskeliya: 'i-003', 'Nanu Oya': 'tlt', Ragala: 'tlt', Mullaitivu: 'i-003',
  Ohiya: 'i-004', Kalmunai: 'herman', Vavuniya: 'orhan', Kilinochchi: 'serendip',
  Trincomalee: 'hope', Batticaloa: 'i-008',
};

function ReadingLink({ place, town, navigate }) {
  if (place === 'MB' && !town) return (
    <Link className={styles.recommendation} href="/initiatives/pen-pal-project">
      The Pen Pal Project <ArrowRight size={18} aria-hidden="true" />
    </Link>
  );
  const id = town ? byTown[town.name] : byPlace[place];
  if (id === 'i-003') return (
    <Link className={styles.recommendation} href="/research/insights">
      How women save together <ArrowRight size={18} aria-hidden="true" />
    </Link>
  );
  const collection = id && collections.find(item => item.entries.some(entry => entry.id === id));
  if (!collection) return null;
  const entry = collection.entries.find(item => item.id === id);
  return (
    <button type="button" className={styles.recommendation}
      onClick={() => navigate({ view: 'cards', id, type: collection.id === 'notes' ? null : collection.id }, 'entry-' + id)}>
      {entry.name ? 'Meet ' + entry.name : entryTitle(entry)} <ArrowRight size={18} aria-hidden="true"/>
    </button>
  );
}

function LocationSync({ sync }) {
  const params = useSearchParams();
  useEffect(() => {
    // A pending router update can resolve after the next search keystroke.
    if (params.toString() === new URL(window.location.href).searchParams.toString()) sync(params.toString());
  }, [params, sync]);
  return null;
}

function moveTo(id, instant = false) {
  const element = document.getElementById(id);
  if (!element) return;
  if (!instant) element.focus({ preventScroll: true });
  if (id === 'atlas-location') {
    const chart = document.getElementById('atlas-chart');
    const top = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop);
    const space = element.getBoundingClientRect().bottom - chart.getBoundingClientRect().top;
    if (space + top + 44 < window.innerHeight) {
      chart.scrollIntoView({ block: 'start', behavior: instant ? 'instant' : 'auto' });
      return;
    }
  }
  const block = id === 'atlas-place' || id === 'atlas-location' ? 'nearest' : 'start';
  element.scrollIntoView({ block, behavior: instant ? 'instant' : 'auto' });
}

function Place({ area, district, town, onRegion, preview, navigate }) {
  if (!area && !district) return (
    <>
      <p className={styles.summary}>Pick a district on the map or choose a region to see who we met and what we learnt.</p>
      <ul className={styles.regions} aria-label="Explore by region">
        {areas.map(item =>
          <li key={item.id}>
            <button type="button" onClick={() => onRegion(item.id)}
              onMouseEnter={() => preview(item.id)} onMouseLeave={() => preview('')}
              onFocus={() => preview(item.id)} onBlur={() => preview('')}>
              {item.name}
              <ArrowRight strokeWidth={1.5} aria-hidden="true" />
            </button>
          </li>
        )}
      </ul>
    </>
  );

  const project = districtProjects[district?.code];
  const province = district && district.province + ' Province';
  const towns = townsFor(area, district);
  const showTown = town && town.name !== district?.name;
  return (
    <div className={styles.place + ' ' + styles.reveal}>
      <nav className={styles.places} aria-label="Map location">
        <button type="button" className={styles.back} onClick={() => onRegion(null)}>
          <ArrowLeft size={18} aria-hidden="true" /> All of Sri Lanka
        </button>
        {area && district &&
          <button type="button" className={styles.back} onClick={() => onRegion(area.id)}>
            <ChevronRight size={16} aria-hidden="true" /> {area.name}
          </button>
        }
      </nav>
      <h3 id="atlas-location" tabIndex={-1}>{town?.name || district?.name || area.name}</h3>
      {district &&
        <p className={styles.placeStatus}>
          {showTown ? district.name + ' district' : area?.name !== province && province}
          <ProjectStatus status={project?.status} />
        </p>
      }
      <p>{town?.note || (!district ? area.description : project?.description) || 'We have no project notes for this district yet. Choose another district to explore the work nearby.'}</p>
      {project && !town && <p className={styles.activities}>{project.projects.join(' · ')}</p>}
      {!town && towns.length > 0 && (towns.length > 1 || towns[0].name !== district?.name) &&
        <ul className={styles.towns} aria-label="Places we visited">
          {towns.map(item => (
            <li key={item.name}>
              <button type="button" onClick={() => navigate({
                view: 'map', district: item.district, place: item.name, region: null, id: null, type: null, q: null, sector: null,
              }, 'atlas-location')}>
                {item.name} <ChevronRight size={14} aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      }
      <ReadingLink place={district?.code || area.id} town={town} navigate={navigate}/>
    </div>
  );
}

export default function Atlas({ shapes, initialQuery = '' }) {
  const map = useRef(null);
  const seen = useInView(map, { once: true, margin: '0px 0px -12% 0px' });
  const [query, setQuery] = useState(initialQuery);
  const [preview, setPreview] = useState('');
  const state = selection(query);
  const { area, district } = state;

  useLayoutEffect(() => {
    if (!initialQuery) return;
    const { view, entryId, area, district } = selection(initialQuery);
    // Wait for Next's route scroll before revealing a deep link. On a phone
    // keep the map and the selected place together whenever they both fit.
    const frame = requestAnimationFrame(() => {
      if (view === 'map') {
        const compact = window.matchMedia('(max-width: 850px)').matches;
        const target = compact && (district || area) ? 'atlas-location' : 'district-map';
        moveTo(target, true);
      } else {
        const entry = entryId && document.getElementById('entry-' + entryId);
        moveTo(entry?.id || 'research-index', true);
      }
    });
    return () => cancelAnimationFrame(frame);
  }, [initialQuery]);

  function navigate(changes, target, replace = false) {
    const url = new URL(window.location.href);
    const collection = state.group.id === 'notes' ? null : state.group.id;
    const place = Object.hasOwn(changes, 'district') ? null : state.town?.name;
    for (const [name, value] of Object.entries({ type: collection, place, ...changes })) {
      if (value) url.searchParams.set(name, value);
      else url.searchParams.delete(name);
    }
    url.hash = '';
    if (url.href !== window.location.href) {
      window.history[replace ? 'replaceState' : 'pushState'](null, '', url);
      setQuery(url.searchParams.toString());
    }
    if (target) requestAnimationFrame(() => {
      if (target === 'atlas-location' && window.matchMedia('(min-width: 851px)').matches) moveTo('district-map');
      else moveTo(target);
    });
  }

  function changePlace(region, code, target) {
    setPreview('');
    navigate({ view: 'map', district: code, region, id: null, type: null, q: null, sector: null }, target);
  }

  function selectDistrict(code, preserveFocus = false) {
    const next = code === district?.code ? null : code;
    const mobile = !preserveFocus && window.matchMedia('(max-width: 850px)').matches;
    const target = next ? 'atlas-location' : 'district-map';
    changePlace(null, next, mobile ? target : null);
  }

  return (
    <>
      <Suspense fallback={null}><LocationSync sync={setQuery} /></Suspense>
      <ResearchOpening navigate={navigate} />
      <section ref={map} data-seen={seen} className={styles.hero} id="district-map" aria-labelledby="atlas-heading" tabIndex={-1}>
        <div className={styles.mast}>
          <h2 className="title" id="atlas-heading">Explore by place</h2>
        </div>
        <SriLankaMap shapes={shapes} district={district} area={area} town={state.town} preview={preview}
          onSelect={selectDistrict} onReset={() => changePlace(null, null)} />
        <div className={styles.panel} id="atlas-place" tabIndex={-1}>
          <div aria-live="polite">
            <Place key={state.town?.name || district?.code || area?.id || 'island'} town={state.town} area={area} district={district} preview={setPreview} navigate={navigate}
              onRegion={value => changePlace(value, null, value ? 'atlas-place' : 'district-map')} />
          </div>
          <div className={styles.shortcuts}>
            <label className={styles.select}>
              <span className="sr-only">Choose a district</span>
              <select value={district?.code || ''} onChange={event => selectDistrict(event.target.value, true)}>
                <option value="">All {districts.length} districts</option>
                {districts.map(item => <option key={item.code} value={item.code}>{item.name}</option>)}
              </select>
              <ChevronDown size={17} aria-hidden="true" />
            </label>
            <button type="button" className={styles.notesLink}
              onClick={() => navigate({ view: 'cards', type: null, sector: null, q: null, id: null }, 'research-index')}>
              {area ? 'Notes from the region' : 'All field notes'} <ArrowDown size={17} aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>
      <FeaturedEssay/>
      <ResearchIndex state={state} navigate={navigate} />
    </>
  );
}
