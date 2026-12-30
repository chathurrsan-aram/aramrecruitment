import { districts } from '@/components/ui/map-utils';
import { insights } from '@/data/insights';
import { partners } from '@/data/partners';
import { places as towns } from '@/data/places';
import { regions } from '@/data/regions';
import { sectors } from '@/data/sectors';
import { districtProjects, DISTRICT_TO_ARAM_REGION } from '@/data/districtProjects';

export const areas = ['northern', 'eastern', 'hill-country'].map(id => regions.find(area => area.id === id));
const plainNames = { sen: 'Special educational needs', 'economic-dev': 'Economic development' };
export const topics = [
  ...sectors.map(({ id, name }) => ({ id, name: plainNames[id] || name })),
  { id: 'cross-sector', name: 'Multiple topics' },
];

// A first read for each topic. Keep the same order when the full archive
// opens so the note a visitor is reading stays in place.
const notes = insights.filter(note => note.type !== 'macro');
const firstReads = ['i-001', 'i-007', 'i-013', 'i-014', 'i-011', 'i-012'];
export const introductions = firstReads.map(id => notes.find(note => note.id === id)).filter(Boolean);
export const collections = [
  { id: 'notes', name: 'Field notes', entries: [...introductions, ...notes.filter(note => !firstReads.includes(note.id))] },
  { id: 'partners', name: 'Partners', entries: partners },
  { id: 'macro', name: 'National context', entries: insights.filter(note => note.type === 'macro') },
];

const places = regions.flatMap(region => region.subRegions);

export function townsFor(area, district) {
  return towns.filter(item => district
    ? item.district === district.code
    : area?.id === DISTRICT_TO_ARAM_REGION[item.district]);
}
const normalise = str => str.toLocaleLowerCase('en-GB').replaceAll('-', ' ').trim();
const place = id => places.find(item => item.id === id)?.name;
const sector = id => topics.find(item => item.id === id)?.name;
export const areaName = id => regions.find(item => item.id === id)?.name;
export const sectorNames = entry => entry.sectors.map(sector).join(', ');
export const entryPlace = entry =>
  (entry.subRegions || [entry.subRegion]).map(place).filter(Boolean).join(', ') || areaName(entry.region) || 'Sri Lanka';
export const entryTitle = entry => entry.title || entry.name;

export function entryAreas(entry, selected) {
  const candidates = selected ? [selected] : areas;
  return candidates.filter(area =>
    area.id === entry.region || area.subRegions.some(place => entry.subRegions?.includes(place.id))
  );
}

// The region names predate the town map. Keep these older links working
// when a field note only records a region or a place outside the 16 stops.
export function entryLocations(entry, selected) {
  const stops = (entry.subRegions || [entry.subRegion])
    .map(id => towns.find(town => town.name === place(id))).filter(Boolean);
  if (stops.length) return stops.map(({ name, district }) => ({ name, district, place: name }));
  return entryAreas(entry, selected).map(({ id, name }) => ({ name, region: id }));
}

export function selection(query) {
  const params = new URLSearchParams(query);
  const code = params.get('district')?.toUpperCase();
  const town = towns.find(item => item.name === params.get('place') && (!code || item.district === code));
  const district = districts.find(item => item.code === (code || town?.district));
  const region = district ? DISTRICT_TO_ARAM_REGION[district.code] : params.get('region');
  const area = areas.find(item => item.id === region);
  const entryId = params.get('id');
  const group = collections.find(group => group.entries.some(item => item.id === entryId))
    || collections.find(group => group.id === (params.get('view') === 'macro' ? 'macro' : params.get('type')))
    || collections[0];
  const topic = topics.find(item => item.id === params.get('sector'));
  const q = (params.get('q') || '').slice(0, 100);
  const view = ['cards', 'macro'].includes(params.get('view')) || (!params.has('view') && (entryId || q || topic || group.id !== 'notes')) ? 'cards' : 'map';
  return { area, district, town, entryId, group, topic, q, view };
}

function searchableText(entry) {
  return normalise([
    entryTitle(entry), entryPlace(entry), entryAreas(entry).map(area => area.name).join(' '), sectorNames(entry),
    entry.type, entry.summary, entry.description, entry.oneLiner, entry.fullText, entry.sectors.join(' '),
    entry.partners?.map(id => partners.find(p => p.id === id)?.name).join(' '),
  ].join(' '));
}

const matchText = new Map(collections.flatMap(({ entries }) => entries.map(entry => [entry, searchableText(entry)])));

export function filterEntries({ area, topic, q }, group) {
  const term = normalise(q);
  const regional = area && group.id !== 'macro';
  return group.entries.filter(entry => {
    if (regional && !entryAreas(entry, area).length) return false;
    if (topic?.id === 'cross-sector' && entry.sectors.length < 2) return false;
    if (topic && topic.id !== 'cross-sector' && !entry.sectors.includes(topic.id)) return false;
    return !term || matchText.get(entry).includes(term);
  });
}

export function suggestions(value) {
  const term = normalise(value);
  if (!term) return [];
  const options = [];
  for (const area of areas) {
    if (normalise(area.name).includes(term)) options.push({ title: area.name, kind: 'Region', region: area.id });
  }
  for (const { code, name } of districts) {
    if (normalise(name).includes(term)) options.push({ title: name, kind: 'District', district: code });
  }
  for (const { name, district } of towns) {
    if (normalise(name).includes(term) && !options.some(item => item.title === name)) {
      options.push({ title: name, kind: 'Place', district, place: name });
    }
  }
  for (const topic of topics) {
    if (normalise(topic.name).includes(term) || normalise(topic.id) === term) {
      options.push({ title: topic.name, kind: 'Topic', sector: topic.id });
    }
  }
  for (const group of collections) {
    for (const entry of group.entries) {
      if (matchText.get(entry).includes(term)) {
        options.push({ title: entryTitle(entry), kind: group.id === 'partners' ? 'Partner' : group.id === 'macro' ? 'Context' : 'Field note', id: entry.id, type: group.id });
      }
    }
  }
  for (const { code, name } of districts) {
    const project = districtProjects[code];
    if (project && !normalise(name).includes(term) && normalise(project.projects.join(' ') + ' ' + project.description).includes(term)) {
      options.push({ title: name, kind: 'District', district: code });
    }
  }
  const priority = item => normalise(item.title).startsWith(term) ? 0 : normalise(item.title).includes(term) ? 1 : 2;
  return options.sort((a, b) => priority(a) - priority(b)).slice(0, 6);
}
