import { useAppStore } from '../../store/appStore';

let watchId: number | null = null;
let orientationHandler: ((e: DeviceOrientationEvent) => void) | null = null;
let orientationEventName: 'deviceorientation' | 'deviceorientationabsolute' | null = null;

type OrientationEventWithCompass = DeviceOrientationEvent & { webkitCompassHeading?: number };
type OrientationEventCtor = typeof DeviceOrientationEvent & {
  requestPermission?: () => Promise<'granted' | 'denied'>;
};

/**
 * Converts an orientation event to a compass heading (degrees clockwise from north),
 * or null if the event isn't referenced to north.
 */
export function headingFromOrientation(e: OrientationEventWithCompass): number | null {
  // iOS Safari: relative events, but with a true compass heading attached.
  if (typeof e.webkitCompassHeading === 'number' && !Number.isNaN(e.webkitCompassHeading)) {
    return e.webkitCompassHeading;
  }
  // Android/Chromium: absolute alpha is counter-clockwise from north.
  if (e.absolute && e.alpha !== null) {
    return (360 - e.alpha) % 360;
  }
  return null;
}

function listenForOrientation(eventName: 'deviceorientation' | 'deviceorientationabsolute') {
  if (orientationHandler) return;
  orientationHandler = (e: DeviceOrientationEvent) => {
    const heading = headingFromOrientation(e);
    if (heading !== null) useAppStore.getState().setUserHeading(heading);
  };
  orientationEventName = eventName;
  window.addEventListener(eventName, orientationHandler);
}

/**
 * Starts compass tracking. On iOS 13+ this asks for permission, which only works when
 * called from a user gesture (e.g. tapping the "my location" button).
 */
function startCompass() {
  if (typeof window === 'undefined' || !('DeviceOrientationEvent' in window)) return;

  const Ctor = window.DeviceOrientationEvent as OrientationEventCtor;
  if (typeof Ctor.requestPermission === 'function') {
    Ctor.requestPermission()
      .then((state) => {
        if (state === 'granted') listenForOrientation('deviceorientation');
        else console.warn('Compass permission denied.');
      })
      .catch((err) => console.warn('Compass permission request failed:', err));
  } else if ('ondeviceorientationabsolute' in window) {
    listenForOrientation('deviceorientationabsolute');
  } else {
    // Fallback: headingFromOrientation ignores events that aren't north-referenced.
    listenForOrientation('deviceorientation');
  }
}

export function startGpsTracking() {
  // Start the compass first and on every call: iOS only allows the permission prompt
  // inside a user gesture, and a later tap can retry if the first request failed.
  startCompass();

  if (watchId !== null) return; // already tracking

  if (!navigator.geolocation) {
    console.warn('Geolocation is not supported by this browser.');
    return;
  }

  // Request high accuracy tracking
  watchId = navigator.geolocation.watchPosition(
    (position) => {
      useAppStore.getState().setUserLocation({
        lat: position.coords.latitude,
        lng: position.coords.longitude,
        accuracy: position.coords.accuracy
      });
      
      // Some devices provide heading via GPS (if moving)
      if (position.coords.heading !== null && !Number.isNaN(position.coords.heading)) {
        useAppStore.getState().setUserHeading(position.coords.heading);
      }
    },
    (err) => {
      console.warn('GPS error:', err);
    },
    {
      enableHighAccuracy: true,
      maximumAge: 1000,
      timeout: 5000
    }
  );
}

export function stopGpsTracking() {
  if (watchId !== null && navigator.geolocation) {
    navigator.geolocation.clearWatch(watchId);
    watchId = null;
  }

  if (orientationHandler && orientationEventName && typeof window !== 'undefined') {
    window.removeEventListener(orientationEventName, orientationHandler);
    orientationHandler = null;
    orientationEventName = null;
  }
  
  useAppStore.getState().setUserLocation(null);
  useAppStore.getState().setUserHeading(null);
}
