import { useEffect, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera } from '@react-three/drei';
import * as THREE from 'three';
import { useAppStore } from '../store/appStore';

interface CamerasProps {
  flyToPosition?: [number, number, number] | null;
}

export function Cameras({ flyToPosition }: CamerasProps) {
  const controlsRef = useRef<any>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera>(null);
  const setFlyToPosition = useAppStore((state) => state.setFlyToPosition);

  // Listen for user interaction to cancel smooth fly-to animation
  useEffect(() => {
    const controls = controlsRef.current;
    if (!controls) return;

    const handleControlStart = () => {
      if (useAppStore.getState().flyToPosition) {
        setFlyToPosition(null);
      }
    };

    controls.addEventListener('start', handleControlStart);
    return () => {
      controls.removeEventListener('start', handleControlStart);
    };
  }, [setFlyToPosition]);

  useFrame((state, delta) => {
    if (flyToPosition && controlsRef.current) {
      const targetVec = new THREE.Vector3(...flyToPosition);
      
      // Target offset position (looking at the building/point from an angle)
      const idealPos = targetVec.clone().add(new THREE.Vector3(40, 65, 80));

      // Lerp target & camera position
      controlsRef.current.target.lerp(targetVec, delta * 4);
      state.camera.position.lerp(idealPos, delta * 4);

      // Check if animation is nearly finished
      const targetDist = controlsRef.current.target.distanceTo(targetVec);
      const camDist = state.camera.position.distanceTo(idealPos);

      if (targetDist < 0.3 && camDist < 0.8) {
        // Snap to exact target and clear fly-to state to allow free OrbitControls
        controlsRef.current.target.copy(targetVec);
        setFlyToPosition(null);
      }
    }
  });

  return (
    <>
      <PerspectiveCamera 
        makeDefault 
        ref={cameraRef} 
        position={[0, 150, 200]} 
        fov={45} 
        near={1} 
        far={1000} 
      />
      <OrbitControls 
        ref={controlsRef} 
        enablePan={true} 
        enableZoom={true} 
        enableRotate={true}
        maxPolarAngle={Math.PI / 2 - 0.05} // don't go below ground
        minDistance={15}
        maxDistance={500}
      />
    </>
  );
}
