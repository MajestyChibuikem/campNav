import { useMemo } from 'react';
import * as THREE from 'three';
import type { OutdoorBuilding } from '../types/data';
import { theme } from './theme';
import { Html } from '@react-three/drei';
import { useAppStore } from '../store/appStore';
import { campusToThree } from '../core/geo';

interface BuildingsProps {
  buildings: OutdoorBuilding[];
  selectedId?: string | null;
}

export function Buildings({ buildings, selectedId }: BuildingsProps) {
  const setSelectedBuildingId = useAppStore((state) => state.setSelectedBuildingId);
  const setSelectedPersonId = useAppStore((state) => state.setSelectedPersonId);
  const setFlyToPosition = useAppStore((state) => state.setFlyToPosition);

  // Generate geometry and materials once per building
  const buildingMeshes = useMemo(() => {
    return buildings.map((b) => {
      const shape = new THREE.Shape();
      let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;

      b.footprint.forEach((point, i) => {
        const x = point[0];
        const y = point[1]; // CF Y (North) maps to -Three.Z after rotation around X by -pi/2
        if (i === 0) shape.moveTo(x, y);
        else shape.lineTo(x, y);

        if (point[0] < minX) minX = point[0];
        if (point[0] > maxX) maxX = point[0];
        if (point[1] < minY) minY = point[1];
        if (point[1] > maxY) maxY = point[1];
      });
      
      const extrudeSettings = {
        depth: b.height,
        bevelEnabled: false,
      };

      const geometry = new THREE.ExtrudeGeometry(shape, extrudeSettings);
      
      const centerX = (minX + maxX) / 2;
      const centerY = (minY + maxY) / 2;
      const threePos = campusToThree(centerX, centerY, b.height + 1.5);
      
      return {
        id: b.id,
        name: b.name,
        floors: b.floors ?? 1,
        geometry,
        color: b.color || '#AAAAAA',
        centerX,
        centerY,
        labelPosition: threePos,
      };
    });
  }, [buildings]);

  const handleSelectBuilding = (id: string, cx: number, cy: number) => {
    setSelectedBuildingId(id);
    setSelectedPersonId(null);
    const pos = campusToThree(cx, cy, 0);
    setFlyToPosition(pos);
  };

  return (
    <group>
      {buildingMeshes.map((bm) => {
        const isSelected = selectedId === bm.id;
        const isDimmed = selectedId && !isSelected;
        
        // Color calculations
        const baseColor = new THREE.Color(bm.color);
        if (isSelected) baseColor.lerp(new THREE.Color(theme.highlightPulseColor), 0.3);
        else if (isDimmed) baseColor.lerp(new THREE.Color(theme.dimColor), 0.6);

        const roofColor = baseColor.clone().lerp(new THREE.Color('#FFFFFF'), theme.roofLightenAmount);

        return (
          <group key={bm.id}>
            <mesh 
              geometry={bm.geometry} 
              rotation={[-Math.PI / 2, 0, 0]} // Rotate so extruded Z points UP (Three.Y)
              castShadow 
              receiveShadow
              onClick={(e) => {
                e.stopPropagation();
                handleSelectBuilding(bm.id, bm.centerX, bm.centerY);
              }}
              onPointerOver={(e) => {
                e.stopPropagation();
                document.body.style.cursor = 'pointer';
              }}
              onPointerOut={() => {
                document.body.style.cursor = 'auto';
              }}
            >
              <meshStandardMaterial attach="material-0" color={baseColor} flatShading />
              <meshStandardMaterial attach="material-1" color={roofColor} flatShading />
            </mesh>
            
            {/* Building Label */}
            <Html 
              position={bm.labelPosition} 
              center 
              style={{
                pointerEvents: 'none',
                background: isSelected ? 'rgba(59, 130, 246, 0.9)' : 'rgba(15, 23, 42, 0.75)',
                color: 'white',
                padding: '4px 8px',
                borderRadius: '6px',
                fontSize: '12px',
                fontWeight: isSelected ? 'bold' : 'normal',
                fontFamily: 'system-ui, sans-serif',
                whiteSpace: 'nowrap',
                transition: 'all 0.2s ease-out',
                opacity: isDimmed ? 0.4 : 1,
                transform: isSelected ? 'scale(1.15)' : 'scale(1)',
                border: isSelected ? '1.5px solid #93c5fd' : '1px solid rgba(255,255,255,0.2)',
                boxShadow: isSelected ? '0 4px 12px rgba(59, 130, 246, 0.4)' : '0 2px 6px rgba(0,0,0,0.3)',
              }}
            >
              {bm.name}
              {bm.floors > 1 && (
                <span style={{ opacity: 0.7, fontSize: '10px', marginLeft: '5px' }}>
                  {bm.floors}F
                </span>
              )}
            </Html>
          </group>
        );
      })}
    </group>
  );
}
