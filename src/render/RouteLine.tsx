import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { Line } from '@react-three/drei';
import type { NavNode } from '../types/data';
import { campusToThree } from '../core/geo';

interface RouteLineProps {
  route: NavNode[];
}

export function RouteLine({ route }: RouteLineProps) {
  const lineRef = useRef<any>(null);

  const points = useMemo(() => {
    if (route.length < 2) return [];
    
    const vecPoints = route.map(n => {
      const p = campusToThree(n.position[0], n.position[1], 0.3); // elevated above ground
      return new THREE.Vector3(p[0], p[1], p[2]); 
    });
    
    if (vecPoints.length === 2) {
      return vecPoints;
    }

    const curve = new THREE.CatmullRomCurve3(vecPoints, false, 'catmullrom', 0.15);
    return curve.getPoints(vecPoints.length * 8);
  }, [route]);

  useFrame((_, delta) => {
    if (lineRef.current?.material) {
      lineRef.current.material.dashOffset -= delta * 4;
    }
  });

  if (points.length < 2) return null;

  return (
    <group>
      {/* Glow shadow line beneath */}
      <Line
        points={points}
        color="#1d4ed8"
        lineWidth={10}
        transparent
        opacity={0.3}
      />
      {/* Main vibrant animated route path */}
      <Line
        ref={lineRef}
        points={points}
        color="#3b82f6"
        lineWidth={6}
        dashed
        dashScale={0.8}
        dashSize={2}
        dashOffset={0}
        gapSize={1}
      />
    </group>
  );
}
