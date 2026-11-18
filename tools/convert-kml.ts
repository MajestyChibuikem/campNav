import { readFileSync, existsSync } from 'fs';
import { resolve } from 'path';

const R = 6371000;
const toRad = (deg: number) => (deg * Math.PI) / 180;

interface GeoConfig {
  lat: number;
  lng: number;
}

function latLngToCampus(lat: number, lng: number, origin: GeoConfig): [number, number] {
  const x = R * toRad(lng - origin.lng) * Math.cos(toRad(origin.lat));
  const y = R * toRad(lat - origin.lat);
  return [Number(x.toFixed(2)), Number(y.toFixed(2))];
}

export function parseKml(kmlString: string, origin?: GeoConfig) {
  // Extract polygon coordinates
  const match = kmlString.match(/<coordinates>([\s\S]*?)<\/coordinates>/i);
  if (!match) {
    console.error('No <coordinates> tag found in KML.');
    return null;
  }

  const rawCoords = match[1].trim().split(/\s+/).map((triplet) => {
    const [lng, lat] = triplet.split(',').map(Number);
    return { lat, lng };
  }).filter((c) => !isNaN(c.lat) && !isNaN(c.lng));

  if (rawCoords.length < 3) {
    console.error('Fewer than 3 valid coordinates found in KML.');
    return null;
  }

  // Remove duplicate closing point if present
  const first = rawCoords[0];
  const last = rawCoords[rawCoords.length - 1];
  const isClosed = Math.abs(first.lat - last.lat) < 1e-8 && Math.abs(first.lng - last.lng) < 1e-8;
  const uniqueCoords = isClosed ? rawCoords.slice(0, -1) : rawCoords;

  // Compute centroid if origin not provided
  if (!origin) {
    const sumLat = uniqueCoords.reduce((acc, c) => acc + c.lat, 0);
    const sumLng = uniqueCoords.reduce((acc, c) => acc + c.lng, 0);
    origin = {
      lat: sumLat / uniqueCoords.length,
      lng: sumLng / uniqueCoords.length,
    };
  }

  // Convert to metric local coordinates
  const footprint = uniqueCoords.map((c) => latLngToCampus(c.lat, c.lng, origin!));

  // Compute bounding box
  const xs = footprint.map((p) => p[0]);
  const ys = footprint.map((p) => p[1]);
  const width = Math.max(...xs) - Math.min(...xs);
  const height = Math.max(...ys) - Math.min(...ys);

  // Compute area
  let signedArea = 0;
  for (let i = 0; i < footprint.length; i++) {
    const p1 = footprint[i];
    const p2 = footprint[(i + 1) % footprint.length];
    signedArea += p1[0] * p2[1] - p2[0] * p1[1];
  }
  const area = Math.abs(signedArea) / 2;

  return {
    origin,
    footprint,
    bbox: { width: Number(width.toFixed(2)), height: Number(height.toFixed(2)) },
    area: Number(area.toFixed(2)),
    pointCount: uniqueCoords.length,
  };
}

// CLI execution
if (process.argv[1]?.endsWith('convert-kml.ts') || process.argv[1]?.endsWith('convert-kml.js')) {
  const filePath = process.argv[2];
  if (!filePath) {
    console.log('Usage: npx tsx tools/convert-kml.ts <path-to-kml-file>');
    process.exit(1);
  }

  const kmlPath = resolve(process.cwd(), filePath);
  if (!existsSync(kmlPath)) {
    console.error(`File not found: ${kmlPath}`);
    process.exit(1);
  }

  const content = readFileSync(kmlPath, 'utf-8');
  const result = parseKml(content);
  if (result) {
    console.log('\n--- KML Conversion Result ---');
    console.log(`Centroid Origin: lat: ${result.origin.lat.toFixed(6)}, lng: ${result.origin.lng.toFixed(6)}`);
    console.log(`Bounding Box: ${result.bbox.width}m (East-West) x ${result.bbox.height}m (North-South)`);
    console.log(`Footprint Area: ${result.area} m²`);
    console.log('\nReady for campus.json footprint:');
    console.log(JSON.stringify(result.footprint));
  }
}
