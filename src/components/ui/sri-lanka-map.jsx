'use client';

import { useEffect, useRef, useState } from 'react';
import { animate, motion, useMotionValue, useReducedMotion } from 'motion/react';
import { Minus, Plus, RotateCcw } from 'lucide-react';
import { districtProjects, DISTRICT_TO_ARAM_REGION } from '@/data/districtProjects';
import { districts, project } from './map-utils';
import styles from '@/app/research/atlas.module.css';

const labels = {
  JA: [241, 61, 146, 78],
  KL: [244, 108, 376, 54],
  MB: [229, 158, 131, 142],
  VA: [285, 183, 133, 225],
  MP: [304, 129, 415, 109],
  TC: [361, 222, 452, 199],
  BC: [424, 325, 487, 301],
  AP: [444, 386, 502, 388],
  NW: [311, 427, 168, 428],
  BD: [360, 422, 472, 447],
};
const statuses = { active: 'Fieldwork', planned: 'Planned', other: 'No record' };
const width = 640;
const height = 610;
const scales = [1, 1.6, 2.5, 4];
const clamp = (v, min, max) => Math.max(min, Math.min(max, v));

export function ProjectStatus({ status = 'other' }) {
  return (
    <span className={styles.status}>
      <span data-swatch={status} aria-hidden="true">
        {status === 'planned' &&
          <svg viewBox="0 0 72 72"><rect width="72" height="72" fill="url(#planned)" /></svg>
        }
      </span>
      {statuses[status]}
    </span>
  );
}

function framing(x, y, scale) {
  const w = width / scale, h = height / scale;
  return [clamp(x - w / 2, 0, width - w), clamp(y - h / 2, 0, height - h), w, h].join(' ');
}

function MapGrid() {
  return (
    <g aria-hidden="true" className={styles.grid}>
      {[80, 81, 82].map(longitude => {
        const x = project([longitude, 0])[0];
        return <g key={longitude}>
          <path d={`M${x},0 v${height}`} />
          <text x={x} y="599" textAnchor="middle">{longitude}° E</text>
        </g>;
      })}
      {[6, 7, 8, 9].map(latitude => {
        const y = project([0, latitude])[1];
        return <g key={latitude}>
          <path d={`M0,${y} h${width}`} />
          <text x="15" y={y - 9}>{latitude}° N</text>
        </g>;
      })}
    </g>
  );
}

function Callout({ district }) {
  const [pinX, pinY, x, y] = labels[district.code];
  const alignRight = x < pinX;
  const touchWidth = district.name.length * 12 + 18;
  return (
    <g className={styles.callout} style={{ '--cue': pinY + 'ms' }} aria-hidden="true">
      <rect x={alignRight ? x - touchWidth : x} y={y - 24} width={touchWidth} height="48" />
      <path pathLength="1" d={`M${pinX},${pinY} L${x + (alignRight ? 30 : -30)},${y} H${x}`} />
      <circle cx={pinX} cy={pinY} r="5.5" />
      <text x={x + (alignRight ? -9 : 9)} y={y} dy=".33em" textAnchor={alignRight ? 'end' : 'start'}>{district.name}</text>
    </g>
  );
}

function TownMarker({ name, x, y, scale }) {
  return (
    <g aria-hidden="true" className={styles.marker} transform={`translate(${x} ${y}) scale(${1 / scale})`}>
      <circle r="13" fill="#32164f" stroke="white" strokeWidth="3"/>
      <circle r="4" fill="#ffc34d"/>
      <text y="43" textAnchor="middle">{name}</text>
    </g>
  );
}

export default function SriLankaMap({ shapes, district, area, town, preview, onSelect, onReset }) {
  const map = useRef(null);
  const drag = useRef(null);
  const [hover, setHover] = useState('');
  const [focus, setFocus] = useState('');
  const [zoom, setZoom] = useState(null);
  const reduced = useReducedMotion();
  const scope = town?.name || district?.code || area?.id || '';
  if (zoom && zoom.scope !== scope) setZoom(null);
  const level = zoom?.level ?? (district ? 2 : 0);
  const highlightedRegion = preview || area?.id;
  const scale = scales[level];
  const centre = shapes.find(shape => shape.code === district?.code);
  const [x, y] = town ? project([town.lon, town.lat]) : [centre?.x ?? width / 2, centre?.y ?? height / 2];
  const initialView = framing(x, y, scale);
  const box = useMotionValue(initialView);
  const current = districts.find(item => item.code === (focus || hover)) || district;

  useEffect(() => {
    if (box.get() === initialView) return;
    // Even a zero-duration animation can finish after a quick Escape.
    if (reduced) {
      box.jump(initialView);
      return;
    }
    const animation = animate(box, initialView, { duration: .46, ease: [.22, .75, .16, 1] });
    return () => animation.stop();
  }, [box, initialView, reduced]);

  function changeLevel(delta) {
    setZoom({ scope, level: clamp(level + delta, 0, scales.length - 1) });
  }

  function startPan(event) {
    drag.current = null;
    if (!level || !event.isPrimary || event.button !== 0) return;
    const [x, y, w, h] = box.get().split(' ').map(Number);
    drag.current = {
      id: event.pointerId, px: event.clientX, py: event.clientY, x: x + w / 2, y: y + h / 2,
      units: 1 / map.current.getScreenCTM().a,
    };
  }

  function pan(event) {
    const origin = drag.current;
    if (!origin || origin.id !== event.pointerId || !event.buttons) return;
    const dx = event.clientX - origin.px;
    const dy = event.clientY - origin.py;
    if (!origin.moved && Math.hypot(dx, dy) < 5) return;
    if (!origin.moved) {
      origin.moved = true;
      setHover('');
      map.current.setPointerCapture(event.pointerId);
      box.stop();
    }
    box.set(framing(origin.x - dx * origin.units, origin.y - dy * origin.units, scale));
  }

  function handleKey(event, index) {
    const { key } = event;
    const next = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[key];
    if (next) {
      const target = districts[(index + next + districts.length) % districts.length];
      if (level) setZoom({ scope, level: 0 });
      map.current.querySelector(`[data-code="${target.code}"]`).focus({ preventScroll: true });
    } else if (key === 'Enter' || key === ' ') onSelect(districts[index].code, true);
    else if (key === '+' || key === '-') changeLevel(key === '+' ? 1 : -1);
    else if (key === 'Escape') {
      setZoom(null);
      onReset();
    } else return;
    event.preventDefault();
  }

  return (
    <figure className={styles.chart} id="atlas-chart" aria-label="Interactive district map of Sri Lanka">
      <div className={styles.chartTop}>
        <span className="label">{current?.name || area?.name || 'Choose a district'}</span>
        <span className={styles.north} aria-hidden="true">N<svg viewBox="0 0 22 28"><path d="M11 1 21 26 11 20 1 26Z" fill="none" stroke="currentColor" strokeWidth="1.4" /><path d="M11 1V20L1 26Z" fill="currentColor" /></svg></span>
      </div>
      <span id="district-guide" className="sr-only">Use the arrow keys to browse districts alphabetically, then press Enter. You can also use the district list.</span>
      <motion.svg
        ref={map} className={styles.island} aria-label="Sri Lanka’s 25 districts"
        role="group" aria-describedby="district-guide"
        viewBox={box} data-zoomed={level > 0}
        onPointerDown={startPan} onPointerMove={pan}
        onPointerLeave={() => setHover('')} onPointerCancel={() => { drag.current = null; }}
      >
        <defs>
          {shapes.map(shape =>
            <path key={shape.code} id={'coast-' + shape.code} d={shape.d} />
          )}
          <pattern id="planned-muted" width="24" height="24" patternUnits="userSpaceOnUse" patternTransform="rotate(30)">
            <rect width="24" height="24" fill="#f3edfb" />
            <path d="M8 0V24" stroke="#bbadd1" strokeWidth="8" />
          </pattern>
          <pattern id="planned" width="24" height="24" patternUnits="userSpaceOnUse" patternTransform="rotate(30)">
            <rect width="24" height="24" fill="#f3edfb" />
            <path d="M8 0V24" stroke="#7853a6" strokeWidth="8" />
          </pattern>
        </defs>
        {!level && <MapGrid />}
        {districts.map((item, index) => {
          const { code, name } = item;
          const status = districtProjects[code]?.status || 'other';
          const selected = district?.code === code;
          return (
            <g key={code} data-code={code} data-status={status}
              className={styles.district}
              role="button"
              aria-label={`${name} district, ${statuses[status]}`}
              aria-pressed={selected}
              tabIndex={code === (focus || district?.code || 'JA') ? 0 : -1}
              data-muted={Boolean(highlightedRegion && DISTRICT_TO_ARAM_REGION[code] !== highlightedRegion)}
              data-hovered={hover === code}
              onFocus={event => { if (event.currentTarget.matches(':focus-visible')) setFocus(code); }}
              onBlur={() => setFocus('')}
              onPointerMove={event => { if (event.pointerType === 'mouse' && !event.buttons && hover !== code) setHover(code); }}
              onPointerLeave={() => setHover('')}
              onClick={() => { setHover(''); if (!drag.current?.moved) onSelect(code); }}
              onKeyDown={event => handleKey(event, index)}
            >
              <use href={'#coast-' + code} transform="scale(.25)" className={styles.land} />
              {!level && labels[code] && <Callout district={item} />}
            </g>
          );
        })}
        {town && level > 0 && <TownMarker name={town.name} x={x} y={y} scale={scale}/>}
      </motion.svg>
      <div className={styles.zoom} role="group" aria-label="Map controls">
        <button type="button" aria-label="Zoom out" disabled={!level} onClick={() => changeLevel(-1)}><Minus size={18}/></button>
        <button type="button" aria-label="Zoom in" disabled={level === scales.length - 1} onClick={() => changeLevel(1)}><Plus size={18}/></button>
        <button type="button" aria-label="Reset map" disabled={!level && !scope} onClick={() => { setZoom(null); onReset(); }}><RotateCcw size={17}/></button>
      </div>
      <figcaption className={styles.caption}>
        <ul aria-label="Map key">
          {Object.keys(statuses).map(status => <li key={status}><ProjectStatus status={status} /></li>)}
        </ul>
      </figcaption>
    </figure>
  );
}
