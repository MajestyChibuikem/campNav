import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { useAppStore } from '../store/appStore';
import { latLngToCampus, campusToThree } from '../core/geo';
import campusDataRaw from '../../data/campus.json';
import * as THREE from 'three';
import type { Campus } from '../types/data';

const campusData = campusDataRaw as unknown as Campus;

export function GpsMarker() {
  const { userLocation, userHeading } = useAppStore();
  const markerRef = useRef<THREE.Group>(null);
  const ringRef = useRef<THREE.Mesh>(null);
  const pointerRef = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    if (!ringRef.current) return;
    
    // Pulsing effect for the ring
    const t = clock.getElapsedTime();
    const scale = 1 + Math.sin(t * 3) * 0.1;
    ringRef.current.scale.set(scale, scale, 1);
    
    (ringRef.current.material as THREE.MeshBasicMaterial).opacity = 0.5 + Math.sin(t * 3) * 0.3;
  });

  if (!userLocation) return null;

  // Convert GPS to Three.js coordinates
  const campusCoords = latLngToCampus(userLocation.lat, userLocation.lng, campusData.origin);
  const threeCoords = campusToThree(campusCoords[0], campusCoords[1]);

  // Z-fighting prevention by raising slightly above ground
  threeCoords[1] = 0.5;

  return (
    <group ref={markerRef} position={threeCoords}>
      {/* Blue Dot */}
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[1.5, 32]} />
        <meshBasicMaterial color="#3b82f6" depthTest={false} />
      </mesh>
      
      {/* White border */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.05, 0]}>
        <circleGeometry args={[2, 32]} />
        <meshBasicMaterial color="white" depthTest={false} />
      </mesh>

      {/* Accuracy Ring (Pulsing) */}
      <mesh ref={ringRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.1, 0]}>
        {/* We divide accuracy by 2 for visual scale roughly */}
        <circleGeometry args={[Math.max(userLocation.accuracy / 2, 3), 32]} />
        <meshBasicMaterial color="#93c5fd" transparent opacity={0.5} depthTest={false} />
      </mesh>

      {/* Heading Pointer Cone */}
      {userHeading !== null && (
        <mesh 
          ref={pointerRef} 
          position={[0, 0, 0]} 
          // Heading is clockwise from North. 
          // Three.js rotation: Y axis is Up. 
          // 0 heading = North = -Z. 90 heading = East = +X.
          // In Three.js, rotating around Y by negative angle goes clockwise.
          rotation={[0, -THREE.MathUtils.degToRad(userHeading), 0]}
        >
          {/* Shift the cone forward (-Z) so it sticks out of the dot */}
          <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, -2.5]}>
            <coneGeometry args={[1, 2, 3]} />
            <meshBasicMaterial color="#3b82f6" depthTest={false} />
          </mesh>
        </mesh>
      )}
    </group>
  );
}
