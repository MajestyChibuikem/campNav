import { useMemo } from 'react';

import type { Polyline } from '../types/data';
import { campusToThree } from '../core/geo';

interface PathsProps {
  paths: Polyline[];
}

export function Paths({ paths }: PathsProps) {
  // Build a single InstancedMesh or merged geometry for all path segments?
  // Since we only have a few paths, we can just render individual meshes or merge them.
  // For simplicity, we'll map them to a group of boxes.
  
  const segments = useMemo(() => {
    const list: { position: [number, number, number], rotation: number, length: number, width: number }[] = [];
    
    paths.forEach(path => {
      for (let i = 0; i < path.points.length - 1; i++) {
        const p1 = campusToThree(path.points[i][0], path.points[i][1]);
        const p2 = campusToThree(path.points[i+1][0], path.points[i+1][1]);
        
        // p1 and p2 have y = 0
        const dx = p2[0] - p1[0];
        const dz = p2[2] - p1[2];
        const length = Math.sqrt(dx * dx + dz * dz);
        const angle = Math.atan2(dx, dz); // Rotation around Y axis
        
        const cx = (p1[0] + p2[0]) / 2;
        const cz = (p1[2] + p2[2]) / 2;
        
        list.push({
          position: [cx, 0.05, cz], // Slightly above ground to avoid z-fighting
          rotation: angle,
          length,
          width: path.width
        });
      }
    });
    
    return list;
  }, [paths]);

  return (
    <group>
      {segments.map((seg, i) => (
        <mesh 
          key={i} 
          position={seg.position} 
          rotation={[0, seg.rotation, 0]}
          receiveShadow
        >
          {/* Box is width x height x length */}
          <boxGeometry args={[seg.width, 0.1, seg.length + seg.width]} />
          <meshStandardMaterial color="#e5e7eb" flatShading />
        </mesh>
      ))}
    </group>
  );
}
