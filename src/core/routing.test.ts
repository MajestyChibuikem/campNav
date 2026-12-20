import { describe, it, expect } from 'vitest';
import { computeRoute, findClosestNode, DEFAULT_START_NODE_ID, MAX_SNAP_DISTANCE_M } from './routing';
import { getBuildingIdFromRoom } from './buildingUtils';
import type { GraphData } from '../types/data';
import graphDataRaw from '../../data/graph.json';
import campusDataRaw from '../../data/campus.json';

const realGraph = graphDataRaw as GraphData;

// A square A-B-C-D (C-D is a slower 15 m walk), a long direct edge A-C,
// and an isolated node X.
//   D(0,10) -15- C(10,10)
//    |            |
//   A(0,0)  ---- B(10,0)
const toyGraph: GraphData = {
  nodes: [
    { id: 'A', kind: 'junction', position: [0, 0] },
    { id: 'B', kind: 'junction', position: [10, 0] },
    { id: 'C', kind: 'junction', position: [10, 10] },
    { id: 'D', kind: 'entrance', buildingId: 'bD', position: [0, 10] },
    { id: 'X', kind: 'junction', position: [100, 100] },
  ],
  edges: [
    { from: 'A', to: 'B', length: 10, kind: 'walk' },
    { from: 'B', to: 'C', length: 10, kind: 'walk' },
    { from: 'C', to: 'D', length: 15, kind: 'walk' },
    { from: 'D', to: 'A', length: 10, kind: 'walk' },
    { from: 'A', to: 'C', length: 50, kind: 'walk' }, // longer than going round
  ],
};

describe('computeRoute', () => {
  it('finds the cheapest path by edge length, not hop count', () => {
    // A-C direct is 1 hop but 50 m; A-B-C is 20 m; A-D-C is 25 m.
    expect(computeRoute(toyGraph, 'A', 'C').map((n) => n.id)).toEqual(['A', 'B', 'C']);
  });

  it('treats edges as undirected', () => {
    expect(computeRoute(toyGraph, 'D', 'B').map((n) => n.id)).toEqual(['D', 'A', 'B']);
    expect(computeRoute(toyGraph, 'B', 'D').map((n) => n.id)).toEqual(['B', 'A', 'D']);
  });

  it('returns a single node when start equals goal', () => {
    expect(computeRoute(toyGraph, 'B', 'B').map((n) => n.id)).toEqual(['B']);
  });

  it('returns an empty route when the goal is unreachable', () => {
    expect(computeRoute(toyGraph, 'A', 'X')).toEqual([]);
  });

  it('returns an empty route for unknown node ids', () => {
    expect(computeRoute(toyGraph, 'A', 'missing')).toEqual([]);
    expect(computeRoute(toyGraph, 'missing', 'A')).toEqual([]);
  });
});

describe('findClosestNode', () => {
  it('snaps to the nearest junction and skips entrances', () => {
    // (1, 9) is right next to entrance D, but entrances are skipped.
    expect(findClosestNode(toyGraph, [1, 9])?.id).not.toBe('D');
    expect(findClosestNode(toyGraph, [9, 1])?.id).toBe('B');
  });

  it('returns null when nothing is within maxDistance', () => {
    expect(findClosestNode(toyGraph, [500, 500], 50)).toBeNull();
    expect(findClosestNode(toyGraph, [12, 0], 5)?.id).toBe('B');
  });

  it('treats a position far from campus as off campus', () => {
    expect(findClosestNode(realGraph, [5000, 5000], MAX_SNAP_DISTANCE_M)).toBeNull();
  });
});

describe('campus graph', () => {
  it('routes from the default start to every building entrance', () => {
    expect(realGraph.nodes.some((n) => n.id === DEFAULT_START_NODE_ID)).toBe(true);

    for (const b of campusDataRaw.buildings) {
      const entrance = realGraph.nodes.find((n) => n.kind === 'entrance' && n.buildingId === b.id);
      expect(entrance, `entrance for ${b.id}`).toBeDefined();
      const route = computeRoute(realGraph, DEFAULT_START_NODE_ID, entrance!.id);
      expect(route.length, `route to ${b.id}`).toBeGreaterThan(0);
    }
  });
});

describe('getBuildingIdFromRoom', () => {
  it('prefers the longest matching prefix', () => {
    expect(getBuildingIdFromRoom('CS-LIB-02')).toBe('fc-library');
    expect(getBuildingIdFromRoom('CS-101')).toBe('fc-hod-final-year');
  });

  it('is case-insensitive and handles missing rooms', () => {
    expect(getBuildingIdFromRoom('cf-001')).toBe('fc-restaurant');
    expect(getBuildingIdFromRoom(undefined)).toBeNull();
    expect(getBuildingIdFromRoom('ZZ-999')).toBeNull();
  });

  it('only maps to buildings that exist in campus.json', () => {
    const ids = new Set(campusDataRaw.buildings.map((b) => b.id));
    for (const room of ['CS-HOD', 'CS-FY', 'CS-CLS', 'CS-LIB', 'CS-SEC', 'CS-ICT', 'CS-CAF', 'CS', 'CF', 'LIB']) {
      expect(ids.has(getBuildingIdFromRoom(room)!), room).toBe(true);
    }
  });
});
