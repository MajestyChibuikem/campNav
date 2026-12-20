import type { GraphData, NavNode } from '../types/data';

function distance(p1: [number, number], p2: [number, number]): number {
  const dx = p1[0] - p2[0];
  const dy = p1[1] - p2[1];
  return Math.sqrt(dx * dx + dy * dy);
}

/** Node used as the route start when there is no usable GPS fix. */
export const DEFAULT_START_NODE_ID = 'n_entrance';

/**
 * Beyond this distance (metres) from every walkway junction, the user is treated as
 * off campus and their position is not used as a route start.
 */
export const MAX_SNAP_DISTANCE_M = 250;

/**
 * Finds the closest non-entrance node to a campus-frame position.
 * Returns null if the graph is empty or no node lies within `maxDistance` metres.
 */
export function findClosestNode(
  graph: GraphData,
  pos: [number, number],
  maxDistance: number = Infinity
): NavNode | null {
  let closest: NavNode | null = null;
  let minD = maxDistance;
  for (const node of graph.nodes) {
    if (node.kind === 'entrance') continue; // better to snap to junctions
    const d = distance(pos, node.position);
    if (d < minD) {
      minD = d;
      closest = node;
    }
  }
  return closest;
}

export function computeRoute(graph: GraphData, startId: string, goalId: string): NavNode[] {
  const nodesMap = new Map<string, NavNode>();
  for (const n of graph.nodes) {
    nodesMap.set(n.id, n);
  }

  // Create adjacency list (undirected)
  const adj = new Map<string, { to: string, length: number }[]>();
  for (const edge of graph.edges) {
    if (!adj.has(edge.from)) adj.set(edge.from, []);
    if (!adj.has(edge.to)) adj.set(edge.to, []);
    adj.get(edge.from)!.push({ to: edge.to, length: edge.length });
    adj.get(edge.to)!.push({ to: edge.from, length: edge.length });
  }

  const startNode = nodesMap.get(startId);
  const goalNode = nodesMap.get(goalId);
  if (!startNode || !goalNode) return [];

  const openSet = new Set<string>([startId]);
  const cameFrom = new Map<string, string>();
  
  const gScore = new Map<string, number>();
  gScore.set(startId, 0);
  
  const fScore = new Map<string, number>();
  fScore.set(startId, distance(startNode.position, goalNode.position));

  while (openSet.size > 0) {
    // Find min fScore
    let currentId = '';
    let minF = Infinity;
    for (const id of openSet) {
      const f = fScore.get(id) ?? Infinity;
      if (f < minF) {
        minF = f;
        currentId = id;
      }
    }

    if (currentId === goalId) {
      // Reconstruct path
      const path: NavNode[] = [];
      let curr: string | undefined = currentId;
      while (curr) {
        path.unshift(nodesMap.get(curr)!);
        curr = cameFrom.get(curr);
      }
      return path;
    }

    openSet.delete(currentId);
    const neighbors = adj.get(currentId) || [];

    for (const neighbor of neighbors) {
      const tentativeG = (gScore.get(currentId) ?? Infinity) + neighbor.length;
      if (tentativeG < (gScore.get(neighbor.to) ?? Infinity)) {
        cameFrom.set(neighbor.to, currentId);
        gScore.set(neighbor.to, tentativeG);
        fScore.set(neighbor.to, tentativeG + distance(nodesMap.get(neighbor.to)!.position, goalNode.position));
        openSet.add(neighbor.to);
      }
    }
  }
  
  return []; // No path found
}
