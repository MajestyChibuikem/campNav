import type { Vec2 } from '../types/data';

// Earth radius in meters
const R = 6371000;

export interface GeoConfig {
  lat: number;
  lng: number;
}

// Convert degrees to radians
export const toRad = (deg: number) => (deg * Math.PI) / 180;
export const toDeg = (rad: number) => (rad * 180) / Math.PI;

/**
 * Converts a lat/lng coordinate to local campus frame (meters)
 * using an equirectangular approximation.
 */
export function latLngToCampus(
  lat: number,
  lng: number,
  origin: GeoConfig
): Vec2 {
  const x =
    R * toRad(lng - origin.lng) * Math.cos(toRad(origin.lat));
  const y = R * toRad(lat - origin.lat);
  return [x, y];
}

/**
 * Converts a local campus coordinate (meters) back to lat/lng.
 */
export function campusToLatLng(
  x: number,
  y: number,
  origin: GeoConfig
): { lat: number; lng: number } {
  const lat = origin.lat + toDeg(y / R);
  const lng = origin.lng + toDeg(x / (R * Math.cos(toRad(origin.lat))));
  return { lat, lng };
}

/**
 * Converts Campus Frame (x, y, z) to Three.js Frame (x, y, z).
 * In Campus Frame: +X is East, +Y is North, +Z is Up.
 * In Three.js: +X is Right, +Y is Up, -Z is Forward.
 * Thus:
 * Three.X = CF.X
 * Three.Y = CF.Z
 * Three.Z = -CF.Y
 */
export function campusToThree(cfX: number, cfY: number, cfZ: number = 0): [number, number, number] {
  return [cfX, cfZ, -cfY];
}

export function threeToCampus(tX: number, tY: number, tZ: number): [number, number, number] {
  return [tX, -tZ, tY];
}
