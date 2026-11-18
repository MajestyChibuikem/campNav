import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { useAppStore } from '../store/appStore';
import { campusToThree, latLngToCampus } from '../core/geo';
import { StudentAvatar } from './StudentAvatar';
import campusDataRaw from '../../data/campus.json';
import type { Campus } from '../types/data';

const campusData = campusDataRaw as unknown as Campus;

// Default walking speed: 2.2 meters per second
const BASE_SPEED_MPS = 2.2;

export function RouteNavigator() {
  const {
    activeRoute,
    navWalkState,
    setNavWalkState,
    navSpeed,
    setNavProgress,
    isFollowCamera,
    userLocation,
    userHeading,
    setCharacterPosition,
    setCharacterHeading,
  } = useAppStore();

  // Convert active route nodes to 3D waypoints
  const waypoints = useMemo(() => {
    if (!activeRoute || activeRoute.length < 2) return [];
    return activeRoute.map((node) => {
      const p = campusToThree(node.position[0], node.position[1], 0);
      return new THREE.Vector3(p[0], 0, p[2]);
    });
  }, [activeRoute]);

  // Compute total route length and cumulative segment lengths
  const { totalLength, segmentLengths } = useMemo(() => {
    if (waypoints.length < 2) return { totalLength: 0, segmentLengths: [] };

    let total = 0;
    const segs: number[] = [];
    for (let i = 0; i < waypoints.length - 1; i++) {
      const len = waypoints[i].distanceTo(waypoints[i + 1]);
      segs.push(len);
      total += len;
    }
    return { totalLength: total, segmentLengths: segs };
  }, [waypoints]);

  // Current distance traversed along route in meters
  const distanceRef = useRef(0);
  const currentPosRef = useRef<[number, number, number]>([0, 0, 0]);
  const currentHeadingRef = useRef(0);

  // Reset when route changes
  useEffect(() => {
    distanceRef.current = 0;
    if (waypoints.length > 0) {
      currentPosRef.current = [waypoints[0].x, 0, waypoints[0].z];
      if (waypoints.length > 1) {
        const dx = waypoints[1].x - waypoints[0].x;
        const dz = waypoints[1].z - waypoints[0].z;
        currentHeadingRef.current = Math.atan2(dx, dz);
      }
      setCharacterPosition(currentPosRef.current);
      setCharacterHeading(currentHeadingRef.current);
    }
  }, [activeRoute, waypoints, setCharacterPosition, setCharacterHeading]);

  useFrame((state, delta) => {
    // 1. ROUTE WALK ANIMATION
    if (waypoints.length >= 2) {
      if (navWalkState === 'walking') {
        const stepDist = BASE_SPEED_MPS * navSpeed * delta;
        distanceRef.current = Math.min(distanceRef.current + stepDist, totalLength);

        // Update progress in store
        const progress = totalLength > 0 ? distanceRef.current / totalLength : 0;
        setNavProgress(progress);

        if (distanceRef.current >= totalLength) {
          setNavWalkState('arrived');
        }
      }

      // Interpolate position along segments according to distanceRef
      let accumulated = 0;
      let targetPos = waypoints[waypoints.length - 1];
      let targetHeading = currentHeadingRef.current;

      for (let i = 0; i < segmentLengths.length; i++) {
        const segLen = segmentLengths[i];
        if (accumulated + segLen >= distanceRef.current || i === segmentLengths.length - 1) {
          const segProgress = segLen > 0 ? (distanceRef.current - accumulated) / segLen : 0;
          const p1 = waypoints[i];
          const p2 = waypoints[i + 1];

          targetPos = new THREE.Vector3().lerpVectors(p1, p2, Math.min(Math.max(segProgress, 0), 1));

          // Forward direction along this segment
          const dx = p2.x - p1.x;
          const dz = p2.z - p1.z;
          targetHeading = Math.atan2(dx, dz);
          break;
        }
        accumulated += segLen;
      }

      currentPosRef.current = [targetPos.x, targetPos.y, targetPos.z];
      currentHeadingRef.current = targetHeading;
      setCharacterPosition(currentPosRef.current);
      setCharacterHeading(currentHeadingRef.current);

      // Third-person camera follow
      if (isFollowCamera) {
        const charVec = new THREE.Vector3(...currentPosRef.current);
        // Follow behind character based on heading
        const followDistance = 14;
        const followHeight = 10;
        const behindOffset = new THREE.Vector3(
          -Math.sin(currentHeadingRef.current) * followDistance,
          followHeight,
          -Math.cos(currentHeadingRef.current) * followDistance
        );

        const targetCamPos = charVec.clone().add(behindOffset);
        state.camera.position.lerp(targetCamPos, delta * 3.5);
        state.camera.lookAt(charVec.clone().add(new THREE.Vector3(0, 1.2, 0)));
      }
    } else if (userLocation) {
      // 2. LIVE GPS TRACKING
      const campusCoords = latLngToCampus(userLocation.lat, userLocation.lng, campusData.origin);
      const threeCoords = campusToThree(campusCoords[0], campusCoords[1], 0);
      currentPosRef.current = [threeCoords[0], 0, threeCoords[2]];

      if (userHeading !== null) {
        // userHeading is degrees clockwise from North
        // Three.js: 0 = North (-Z), 90 = East (+X)
        currentHeadingRef.current = THREE.MathUtils.degToRad(-userHeading);
      }

      setCharacterPosition(currentPosRef.current);
      setCharacterHeading(currentHeadingRef.current);
    }
  });

  // Determine avatar render position and parameters
  let avatarPos: [number, number, number] | null = null;
  let isWalking = false;

  if (waypoints.length >= 2) {
    avatarPos = currentPosRef.current;
    isWalking = navWalkState === 'walking';
  } else if (userLocation) {
    const campusCoords = latLngToCampus(userLocation.lat, userLocation.lng, campusData.origin);
    const threeCoords = campusToThree(campusCoords[0], campusCoords[1], 0);
    avatarPos = [threeCoords[0], 0, threeCoords[2]];
    isWalking = false;
  } else {
    // Default idle student position at the Faculty Entrance gate
    const gateThree = campusToThree(-2, -31, 0);
    avatarPos = [gateThree[0], 0, gateThree[2]];
    isWalking = false;
  }

  if (!avatarPos) return null;

  return (
    <StudentAvatar
      position={avatarPos}
      heading={currentHeadingRef.current}
      isWalking={isWalking}
      walkSpeed={navSpeed}
      label={navWalkState === 'arrived' ? '🎉 Arrived!' : 'Student Guide'}
    />
  );
}
