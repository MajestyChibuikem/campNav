import { readFileSync, existsSync } from 'fs';
import { resolve } from 'path';
import { getBuildingIdFromRoom } from '../src/core/buildingUtils';

// Errors fail the run (exit 1). Warnings are printed but don't fail it.

let errorCount = 0;
let warningCount = 0;

const reportError = (msg: string) => {
  console.error(`❌ ERROR: ${msg}`);
  errorCount++;
};

const reportWarning = (msg: string) => {
  console.warn(`⚠️  WARNING: ${msg}`);
  warningCount++;
};

const reportSuccess = (msg: string) => {
  console.log(`✅ ${msg}`);
};

const isVec2 = (v: unknown): v is [number, number] =>
  Array.isArray(v) && v.length === 2 && v.every((n) => typeof n === 'number' && Number.isFinite(n));

function loadJson(relPath: string, required: boolean): any {
  const fullPath = resolve(process.cwd(), relPath);
  if (!existsSync(fullPath)) {
    if (required) reportError(`${relPath} not found`);
    return undefined;
  }
  try {
    return JSON.parse(readFileSync(fullPath, 'utf-8'));
  } catch (err: any) {
    reportError(`${relPath} is not valid JSON: ${err.message}`);
    return undefined;
  }
}

function validateCampus(campus: any): Set<string> {
  const buildingIds = new Set<string>();
  if (!campus) return buildingIds;

  if (!campus.origin || typeof campus.origin.lat !== 'number' || typeof campus.origin.lng !== 'number') {
    reportError('campus.origin must contain numeric lat and lng');
  }

  if (!Array.isArray(campus.buildings)) {
    reportError('campus.buildings must be an array');
    return buildingIds;
  }

  for (const b of campus.buildings) {
    if (!b.id) {
      reportError('Building missing id');
      continue;
    }
    if (buildingIds.has(b.id)) reportError(`Duplicate building id: ${b.id}`);
    buildingIds.add(b.id);

    if (!b.name) reportError(`Building ${b.id} is missing a name`);
    if (!Array.isArray(b.footprint) || b.footprint.length < 3) {
      reportError(`Building ${b.id} must have a footprint with at least 3 points`);
    } else if (!b.footprint.every(isVec2)) {
      reportError(`Building ${b.id} footprint must contain [x, y] number pairs`);
    }
    if (typeof b.height !== 'number' || b.height <= 0) {
      reportError(`Building ${b.id} must have a positive height`);
    }
  }

  for (const key of ['paths', 'roads'] as const) {
    for (const line of campus[key] ?? []) {
      if (!Array.isArray(line.points) || line.points.length < 2 || !line.points.every(isVec2)) {
        reportError(`${key} entry ${line.id ?? '(no id)'} needs at least 2 [x, y] points`);
      }
    }
  }

  for (const poi of campus.pois ?? []) {
    if (!isVec2(poi.position)) reportError(`POI ${poi.id ?? '(no id)'} has an invalid position`);
  }

  reportSuccess(`Checked ${campus.buildings.length} buildings in campus.json`);
  return buildingIds;
}

function validateGraph(graph: any, buildingIds: Set<string>) {
  if (!graph) return;
  if (!Array.isArray(graph.nodes) || !Array.isArray(graph.edges)) {
    reportError('graph.json must contain nodes and edges arrays');
    return;
  }

  const nodeIds = new Set<string>();
  const buildingsWithEntrance = new Set<string>();

  for (const n of graph.nodes) {
    if (!n.id) {
      reportError('Graph node missing id');
      continue;
    }
    if (nodeIds.has(n.id)) reportError(`Duplicate graph node id: ${n.id}`);
    nodeIds.add(n.id);

    if (!isVec2(n.position)) reportError(`Graph node ${n.id} has an invalid position`);

    if (n.kind === 'entrance') {
      if (!n.buildingId) {
        reportError(`Entrance node ${n.id} is missing buildingId`);
      } else if (!buildingIds.has(n.buildingId)) {
        reportError(`Entrance node ${n.id} points to unknown building ${n.buildingId}`);
      } else {
        buildingsWithEntrance.add(n.buildingId);
      }
    }
  }

  const adjacency = new Map<string, string[]>();
  for (const id of nodeIds) adjacency.set(id, []);

  for (const e of graph.edges) {
    const label = `${e.from} -> ${e.to}`;
    if (!nodeIds.has(e.from)) reportError(`Edge ${label} starts at unknown node ${e.from}`);
    if (!nodeIds.has(e.to)) reportError(`Edge ${label} ends at unknown node ${e.to}`);
    if (typeof e.length !== 'number' || !(e.length > 0)) {
      reportError(`Edge ${label} must have a positive length`);
    }
    if (nodeIds.has(e.from) && nodeIds.has(e.to)) {
      adjacency.get(e.from)!.push(e.to);
      adjacency.get(e.to)!.push(e.from);
    }
  }

  for (const id of buildingIds) {
    if (!buildingsWithEntrance.has(id)) {
      reportError(`Building ${id} has no entrance node in graph.json, so it can't be routed to`);
    }
  }

  // Every node should be reachable from every other (the graph is undirected).
  const [first] = nodeIds;
  if (first) {
    const seen = new Set<string>([first]);
    const queue = [first];
    while (queue.length > 0) {
      for (const next of adjacency.get(queue.shift()!)!) {
        if (!seen.has(next)) {
          seen.add(next);
          queue.push(next);
        }
      }
    }
    const unreachable = [...nodeIds].filter((id) => !seen.has(id));
    if (unreachable.length > 0) {
      reportError(`Graph is disconnected; unreachable from ${first}: ${unreachable.join(', ')}`);
    }
  }

  reportSuccess(`Checked ${graph.nodes.length} nodes and ${graph.edges.length} edges in graph.json`);
}

function validatePeople(people: any, buildingIds: Set<string>) {
  if (people === undefined) return;
  if (!Array.isArray(people)) {
    reportError('people.json must contain an array');
    return;
  }

  const ids = new Set<string>();
  for (const p of people) {
    if (!p.id) {
      reportError('Person missing id');
      continue;
    }
    if (ids.has(p.id)) reportError(`Duplicate person id: ${p.id}`);
    ids.add(p.id);
    if (!p.name) reportError(`Person ${p.id} is missing a name`);

    if (p.roomId) {
      const buildingId = getBuildingIdFromRoom(p.roomId);
      if (!buildingId) {
        reportWarning(
          `${p.name ?? p.id} (room ${p.roomId}) has no building mapping in buildingUtils.ts; they won't be routable`
        );
      } else if (!buildingIds.has(buildingId)) {
        reportError(`Room ${p.roomId} maps to unknown building ${buildingId}`);
      }
    }
  }

  reportSuccess(`Checked ${people.length} people in people.json`);
}

function validate() {
  const campus = loadJson('data/campus.json', true);
  const buildingIds = validateCampus(campus);
  validateGraph(loadJson('data/graph.json', false), buildingIds);
  validatePeople(loadJson('data/people.json', false), buildingIds);

  if (errorCount > 0) {
    console.error(`\nValidation failed with ${errorCount} error(s) and ${warningCount} warning(s).`);
    process.exit(1);
  }
  console.log(
    warningCount > 0
      ? `\nData validation passed with ${warningCount} warning(s).`
      : '\nData validation successful! 🎉'
  );
}

validate();
