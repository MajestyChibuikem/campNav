import { describe, it, expect } from 'vitest';
import { searchPlaces } from './search';

describe('Search', () => {
  it('returns empty array for empty query', () => {
    expect(searchPlaces('')).toHaveLength(0);
    expect(searchPlaces('   ')).toHaveLength(0);
  });

  it('finds a building by name', () => {
    const results = searchPlaces('Faculty Library');
    expect(results.length).toBeGreaterThan(0);
    expect(results[0].id).toBe('fc-library');
  });

  it('finds a person by name and includes buildingId', () => {
    const results = searchPlaces('Chidi Okonkwo');
    expect(results.length).toBeGreaterThan(0);
    expect(results[0].id).toBe('p1');
    expect(results[0].buildingId).toBe('fc-hod-final-year');
  });

  it('fuzzy matches with typos', () => {
    const results = searchPlaces('lybrary'); // typo for Library
    expect(results.length).toBeGreaterThan(0);
    expect(results[0].id).toBe('fc-library');
  });
});
