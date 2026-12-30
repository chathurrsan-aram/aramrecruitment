import { districts } from '@/components/ui/map-utils';
import { insights } from '@/data/insights';
import { partners } from '@/data/partners';
import { regions } from '@/data/regions';
import { sectors } from '@/data/sectors';
import { districtProjects, DISTRICT_TO_ARAM_REGION } from '@/data/districtProjects';

export const areas = ['northern', 'eastern', 'hill-country'].map(id => regions.find(area => area.id === id));
export const topics = [...sectors, { id: 'cross-sector', name: 'Cross-sector' }];
export const collections = [
  { id: 'notes', name: 'Field notes', entries: insights.filter(note => note.type !== 'macro') },
  { id: 'partners', name: 'Partners', entries: partners },
  { id: 'macro', name: 'National context', entries: insights.filter(note => note.type === 'macro') },
];

const places = regions.flatMap(region => region.subRegions);
const normalise = str => str.toLocaleLowerCase('en-GB').replaceAll('-', ' ').trim();
const place = id => places.find(item => item.id === id)?.name;
const sector = id => sectors.find(item => item.id === id)?.name;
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

export function selection(query) {
  const params = new URLSearchParams(query);
  const district = districts.find(item => item.code === params.get('district')?.toUpperCase());
  const region = district ? DISTRICT_TO_ARAM_REGION[district.code] : params.get('region');
  const area = areas.find(item => item.id === region);
  const entryId = params.get('id');
  const group = collections.find(group => group.entries.some(item => item.id === entryId))
    || collections.find(group => group.id === (params.get('view') === 'macro' ? 'macro' : params.get('type')))
    || collections[0];
  const topic = topics.find(item => item.id === params.get('sector'));
  const q = (params.get('q') || '').slice(0, 100);
  const view = ['cards', 'macro'].includes(params.get('view')) || (!params.has('view') && (entryId || q || topic || group.id !== 'notes')) ? 'cards' : 'map';
  return { area, district, entryId, group, topic, q, view };
}

function searchableText(entry) {
  return normalise([
    entryTitle(entry), entryPlace(entry), entryAreas(entry).map(area => area.name).join(' '), sectorNames(entry),
    entry.type, entry.summary, entry.description, entry.oneLiner, entry.fullText,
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
  for (const topic of topics) {
    if (normalise(topic.name).includes(term)) options.push({ title: topic.name, kind: 'Sector', sector: topic.id });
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
