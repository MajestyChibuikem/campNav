import { describe, it, expect } from 'vitest';
import { headingFromOrientation } from './gps';

const evt = (fields: Record<string, unknown>) => fields as unknown as DeviceOrientationEvent;

describe('headingFromOrientation', () => {
  it('uses webkitCompassHeading on iOS even when the event is not absolute', () => {
    expect(headingFromOrientation(evt({ absolute: false, alpha: 10, webkitCompassHeading: 87 }))).toBe(87);
  });

  it('converts absolute alpha (counter-clockwise) to a clockwise heading', () => {
    expect(headingFromOrientation(evt({ absolute: true, alpha: 90 }))).toBe(270);
    expect(headingFromOrientation(evt({ absolute: true, alpha: 0 }))).toBe(0);
  });

  it('ignores events that are not referenced to north', () => {
    expect(headingFromOrientation(evt({ absolute: false, alpha: 45 }))).toBeNull();
    expect(headingFromOrientation(evt({ absolute: true, alpha: null }))).toBeNull();
  });
});
