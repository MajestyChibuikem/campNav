import { useMemo } from 'react';
import * as THREE from 'three';
import { theme } from './theme';

// Faculty of Computing encompassing compound boundary (campus frame coordinates in meters)
const COMPOUND_BOUNDARY: [number, number][] = [
  [-25.96, -20.44],
  [-1.40, -31.41],
  [29.92, -2.73],
  [19.75, 12.62],
  [14.71, 19.68],
  [7.22, 25.88],
  [-12.35, 7.67],
  [-31.91, -11.14],
];

export function Ground() {
  const { apronGeometry, borderLine } = useMemo(() => {
    // 1. Compound apron shape (paved/courtyard surface)
    const shape = new THREE.Shape();
    COMPOUND_BOUNDARY.forEach((pt, i) => {
      if (i === 0) shape.moveTo(pt[0], pt[1]);
      else shape.lineTo(pt[0], pt[1]);
    });
    const apron = new THREE.ShapeGeometry(shape);

    // 2. Perimeter border line (matches Google Earth yellow outline)
    const points = COMPOUND_BOUNDARY.map(
      (pt) => new THREE.Vector3(pt[0], 0.04, -pt[1])
    );
    const lineGeom = new THREE.BufferGeometry().setFromPoints(points);
    const lineMat = new THREE.LineBasicMaterial({
      color: '#facc15',
      linewidth: 2,
      transparent: true,
      opacity: 0.85,
    });
    const line = new THREE.LineLoop(lineGeom, lineMat);

    return { apronGeometry: apron, borderLine: line };
  }, []);

  return (
    <group>
      {/* Surrounding landscape */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.1, 0]} receiveShadow>
        <planeGeometry args={[600, 600]} />
        <meshStandardMaterial color={theme.groundColor} roughness={0.9} />
      </mesh>
      
      {/* Subtle campus grid alignment lines */}
      <gridHelper 
        args={[600, 60, theme.gridColor, theme.gridColor]} 
        position={[0, 0.01, 0]} 
      />

      {/* Faculty compound paved ground / courtyard apron */}
      <mesh 
        geometry={apronGeometry} 
        rotation={[-Math.PI / 2, 0, 0]} 
        position={[0, 0.02, 0]} 
        receiveShadow
      >
        <meshStandardMaterial color="#4a5d4e" roughness={0.8} />
      </mesh>

      {/* Faculty perimeter fence / boundary line */}
      <primitive object={borderLine} />
    </group>
  );
}
