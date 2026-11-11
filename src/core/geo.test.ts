import { describe, it, expect } from 'vitest';
import { latLngToCampus, campusToLatLng, campusToThree, threeToCampus } from './geo';

describe('Geo transformations', () => {
  const config = { lat: 6.471, lng: 7.550 };

  it('converts origin to [0, 0]', () => {
    const [x, y] = latLngToCampus(config.lat, config.lng, config);
    expect(x).toBeCloseTo(0);
    expect(y).toBeCloseTo(0);
  });

  it('round-trips lat/lng to campus and back', () => {
    const testLat = 6.472;
    const testLng = 7.551;
    const [x, y] = latLngToCampus(testLat, testLng, config);
    const result = campusToLatLng(x, y, config);
    expect(result.lat).toBeCloseTo(testLat, 5);
    expect(result.lng).toBeCloseTo(testLng, 5);
  });

  it('converts campus frame to three.js frame', () => {
    // CF.X = 10, CF.Y = 20, CF.Z = 30
    // Expected: Three.X = 10, Three.Y = 30, Three.Z = -20
    const [tx, ty, tz] = campusToThree(10, 20, 30);
    expect(tx).toBe(10);
    expect(ty).toBe(30);
    expect(tz).toBe(-20);
  });

  it('round-trips three.js frame to campus frame', () => {
    const cf = [10, 20, 30];
    const three = campusToThree(cf[0], cf[1], cf[2]);
    const backToCf = threeToCampus(three[0], three[1], three[2]);
    
    expect(backToCf[0]).toBe(cf[0]);
    expect(backToCf[1]).toBe(cf[1]);
    expect(backToCf[2]).toBe(cf[2]);
  });
});
