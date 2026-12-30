'use client';

import { Suspense, useEffect, useLayoutEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { ArrowDown, ArrowLeft, ArrowRight, ChevronDown, ChevronRight } from 'lucide-react';
import SriLankaMap, { ProjectStatus } from '@/components/ui/sri-lanka-map';
import { districts } from '@/components/ui/map-utils';
import { districtProjects } from '@/data/districtProjects';
import { areas, selection } from './catalogue';
import ResearchIndex from './ResearchIndex';
import styles from '@/app/research/atlas.module.css';

const regionPlaces = new Intl.ListFormat('en-GB');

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
      chart.scrollIntoView({ block: 'start' });
      return;
    }
  }
  const block = id === 'atlas-place' || id === 'atlas-location' ? 'nearest' : 'start';
  element.scrollIntoView({ block, behavior: instant ? 'instant' : 'auto' });
}

function Place({ area, district, onRegion, preview }) {
  if (!area && !district) return (
    <>
      <p className={styles.summary}>Explore work across three regions, from the tea estates of Maskeliya to the northern coast.</p>
      <ul className={styles.regions} aria-label="Explore by region">
        {areas.map((item, index) =>
          <li key={item.id}>
            <button type="button" onClick={() => onRegion(item.id)}
              onMouseEnter={() => preview(item.id)} onMouseLeave={() => preview('')}
              onFocus={() => preview(item.id)} onBlur={() => preview('')}>
              <span className="label" aria-hidden="true">0{index + 1}</span>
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
      <h2 id="atlas-location" tabIndex={-1}>{district?.name || area.name}</h2>
      {district &&
        <p className={styles.placeStatus}>
          {area?.name !== province && province}
          <ProjectStatus status={project?.status} />
        </p>
      }
      <p>{!district ? area.description : project?.description || 'We have no project notes for this district yet. Choose another district to explore the work nearby.'}</p>
      {!district &&
        <dl className={styles.projects}>
          <dt>Places</dt>
          <dd>{regionPlaces.format(area.subRegions.map(item => item.name))}</dd>
        </dl>
      }
      {project &&
        <dl className={styles.projects}>
          <dt>{project.status === 'active' ? 'Recorded work' : 'Proposed work'}</dt>
          <dd>{project.projects.join(', ')}</dd>
        </dl>
      }
    </div>
  );
}

export default function Atlas({ shapes, initialQuery = '' }) {
  const [query, setQuery] = useState(initialQuery);
  const [preview, setPreview] = useState('');
  const state = selection(query);
  const { area, district } = state;

  useLayoutEffect(() => {
    const { view, entryId } = selection(initialQuery);
    if (view !== 'cards') return;
    // Let Next finish its route scroll before positioning a linked profile.
    const frame = requestAnimationFrame(() => {
      const entry = entryId && document.getElementById('entry-' + entryId);
      moveTo(entry?.id || 'research-index', true);
    });
    return () => cancelAnimationFrame(frame);
  }, [initialQuery]);

  function navigate(changes, target, replace = false) {
    const url = new URL(window.location.href);
    const collection = state.group.id === 'notes' ? null : state.group.id;
    for (const [name, value] of Object.entries({ type: collection, ...changes })) {
      if (value) url.searchParams.set(name, value);
      else url.searchParams.delete(name);
    }
    url.hash = '';
    if (url.href !== window.location.href) {
      window.history[replace ? 'replaceState' : 'pushState'](null, '', url);
      setQuery(url.searchParams.toString());
    }
    if (target) requestAnimationFrame(() => moveTo(target));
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
      <section className={styles.hero} id="district-map" aria-labelledby="atlas-heading" tabIndex={-1}>
        <div className={styles.mast}>
          <p className="label">Research &amp; insights</p>
          <h1 className="display" id="atlas-heading">Fieldwork in <span>Sri Lanka</span></h1>
        </div>
        <SriLankaMap shapes={shapes} district={district} area={area} preview={preview}
          onSelect={selectDistrict} onReset={() => changePlace(null, null)} />
        <div className={styles.panel} id="atlas-place" tabIndex={-1}>
          <div aria-live="polite">
            <Place key={district?.code || area?.id || 'island'} area={area} district={district} preview={setPreview}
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
              {area ? 'Regional notes' : 'Browse notes'} <ArrowDown size={17} aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>
      <ResearchIndex state={state} navigate={navigate} />
    </>
  );
}
