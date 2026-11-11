import { useAppStore } from '../../store/appStore';

let watchId: number | null = null;
let orientationHandler: ((e: DeviceOrientationEvent) => void) | null = null;

export function startGpsTracking() {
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

  // Compass heading (DeviceOrientation)
  if (typeof window !== 'undefined' && 'ondeviceorientationabsolute' in window) {
    orientationHandler = (e: DeviceOrientationEvent) => {
      if (e.absolute && e.alpha !== null) {
        let heading = 360 - e.alpha;
        
        if ('webkitCompassHeading' in e) {
          heading = (e as any).webkitCompassHeading;
        }

        useAppStore.getState().setUserHeading(heading);
      }
    };
    
    window.addEventListener('deviceorientationabsolute', orientationHandler);
  }
}

export function stopGpsTracking() {
  if (watchId !== null && navigator.geolocation) {
    navigator.geolocation.clearWatch(watchId);
    watchId = null;
  }

  if (orientationHandler && typeof window !== 'undefined') {
    window.removeEventListener('deviceorientationabsolute', orientationHandler);
    orientationHandler = null;
  }
  
  useAppStore.getState().setUserLocation(null);
  useAppStore.getState().setUserHeading(null);
}
