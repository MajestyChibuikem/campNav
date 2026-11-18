export type Vec2 = [number, number]; // meters

export interface Campus {
  origin: { lat: number; lng: number };
  buildings: OutdoorBuilding[];
  roads: Polyline[];
  paths: Polyline[];        // walkways
  props: Prop[];            // trees, lamp posts
  pois: Poi[];              // gates, cafeteria, etc.
}

export interface OutdoorBuilding {
  id: string;               // "fc-library"
  name: string;
  footprint: Vec2[];        // polygon in campus frame
  floors?: number;          // number of storeys (1 = ground only)
  height: number;           // total height in meters (all floors combined)
  color?: string;
  detailFile?: string;      // "buildings/fc-library.json" if interior exists
}

export interface Polyline {
  id: string;
  points: Vec2[];
  width: number;
}

export interface Prop {
  id: string;
  kind: 'tree' | 'lamp' | 'other';
  position: Vec2;
}

export interface Poi {
  id: string;
  name: string;
  position: Vec2;
  kind: 'gate' | 'cafeteria' | 'landmark' | 'other';
}

export interface BuildingDetail {
  id: string;
  origin: Vec2;             // in campus frame
  rotationDeg: number;
  floorHeight: number;
  floors: Floor[];
  anchors: Anchor[];
}

export interface Floor {
  level: number;            // 0 = ground
  name: string;             // "Ground floor"
  outline: Vec2[];          // building frame
  rooms: Room[];
  corridors?: Vec2[][];     // walkable polygons, optional visual
}

export interface Room {
  id: string;               // "CS-204"
  label: string;            // "CS 204"
  kind: "office" | "lecture-hall" | "lab" | "toilet" | "stairs" | "lift" | "other";
  polygon: Vec2[];
  door: Vec2;               // door position, building frame
  doorFacing?: number;      // degrees, direction you face when entering
  occupantIds?: string[];   // references people.json
  notes?: string;           // e.g., "second door after the stairs, left side"
}

export interface Person {
  id: string;
  name: string;
  title?: string;
  department?: string;
  roomId?: string;
  officeHours?: string;
}

export interface Anchor {
  id: string;               // encoded in the QR code, e.g. "GOU:CS:0:STAIR-W"
  floor: number;
  position: Vec2;           // building frame
  facing?: number;          // degrees; useful to reset heading
  description: string;
}

export interface NavNode {
  id: string;
  buildingId?: string;      // undefined for outdoor
  floor?: number;
  position: Vec2;           // campus or building frame depending on buildingId
  kind: "junction" | "door" | "stairs" | "lift" | "entrance" | "outdoor";
}

export interface NavEdge {
  from: string;
  to: string;
  length: number;           // meters (computed, but can be overridden)
  kind: "walk" | "stairs" | "lift";
  accessible?: boolean;     // wheelchair-friendly
}

export interface GraphData {
  nodes: NavNode[];
  edges: NavEdge[];
}
