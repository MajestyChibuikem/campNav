import Fuse from 'fuse.js';
import type { OutdoorBuilding, Person, Poi } from '../types/data';
import campusDataRaw from '../../data/campus.json';
import peopleDataRaw from '../../data/people.json';
import { getBuildingIdFromRoom } from './buildingUtils';

export type SearchResultType = 'building' | 'person' | 'poi';

export interface SearchResult {
  id: string;
  type: SearchResultType;
  title: string;
  subtitle?: string;
  buildingId?: string; // which building this belongs to
}

// Prepare data for Fuse
const items: SearchResult[] = [];

const campus = campusDataRaw as any;
const people = peopleDataRaw as Person[];

campus.buildings.forEach((b: OutdoorBuilding) => {
  items.push({
    id: b.id,
    type: 'building',
    title: b.name,
    buildingId: b.id
  });
});

campus.pois.forEach((p: Poi) => {
  items.push({
    id: p.id,
    type: 'poi',
    title: p.name,
    subtitle: p.kind,
  });
});

people.forEach((p: Person) => {
  const buildingId = getBuildingIdFromRoom(p.roomId) || undefined;

  items.push({
    id: p.id,
    type: 'person',
    title: p.name,
    subtitle: `${p.title}${p.department ? ` • ${p.department}` : ''}`,
    buildingId,
  });
});

const fuse = new Fuse(items, {
  keys: ['title', 'subtitle'],
  threshold: 0.4, // fuzzy matching threshold
});

export function searchPlaces(query: string): SearchResult[] {
  if (!query.trim()) return [];
  return fuse.search(query).map(r => r.item);
}
