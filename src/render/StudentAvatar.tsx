import { useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';

interface StudentAvatarProps {
  position: [number, number, number];
  heading: number; // in radians
  isWalking: boolean;
  walkSpeed?: number;
  label?: string;
}

export function StudentAvatar({
  position,
  heading,
  isWalking,
  walkSpeed = 1,
  label = 'Student',
}: StudentAvatarProps) {
  const rootRef = useRef<THREE.Group>(null);
  const leftLegRef = useRef<THREE.Group>(null);
  const rightLegRef = useRef<THREE.Group>(null);
  const leftArmRef = useRef<THREE.Group>(null);
  const rightArmRef = useRef<THREE.Group>(null);
  const torsoRef = useRef<THREE.Group>(null);
  const walkTimeRef = useRef(0);

  useFrame((_, delta) => {
    if (!rootRef.current) return;

    // Smoothly rotate character to target heading
    let currentRot = rootRef.current.rotation.y;
    // Normalize angle difference for shortest turn
    let diff = heading - currentRot;
    while (diff < -Math.PI) diff += Math.PI * 2;
    while (diff > Math.PI) diff -= Math.PI * 2;
    rootRef.current.rotation.y += diff * Math.min(delta * 12, 1);

    if (isWalking) {
      walkTimeRef.current += delta * 8 * walkSpeed;
      const t = walkTimeRef.current;

      const legSwing = Math.sin(t) * 0.55;
      const armSwing = Math.sin(t) * 0.45;
      const bodyBob = Math.abs(Math.sin(t)) * 0.06;

      if (leftLegRef.current) leftLegRef.current.rotation.x = legSwing;
      if (rightLegRef.current) rightLegRef.current.rotation.x = -legSwing;
      if (leftArmRef.current) leftArmRef.current.rotation.x = -armSwing;
      if (rightArmRef.current) rightArmRef.current.rotation.x = armSwing;
      if (torsoRef.current) torsoRef.current.position.y = 0.8 + bodyBob;
    } else {
      // Idle breathing / return to rest pose
      if (leftLegRef.current) leftLegRef.current.rotation.x *= 0.85;
      if (rightLegRef.current) rightLegRef.current.rotation.x *= 0.85;
      if (leftArmRef.current) leftArmRef.current.rotation.x *= 0.85;
      if (rightArmRef.current) rightArmRef.current.rotation.x *= 0.85;
      if (torsoRef.current) {
        const idleBob = Math.sin(Date.now() * 0.003) * 0.015;
        torsoRef.current.position.y = 0.8 + idleBob;
      }
    }
  });

  return (
    <group position={position}>
      {/* Soft ground shadow circle */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]}>
        <circleGeometry args={[0.55, 24]} />
        <meshBasicMaterial color="#0f172a" transparent opacity={0.35} depthWrite={false} />
      </mesh>

      {/* Main Avatar Body Group */}
      <group ref={rootRef}>
        {/* Torso & Upper Body */}
        <group ref={torsoRef} position={[0, 0.8, 0]}>
          {/* Jacket / Hoodie Torso */}
          <mesh position={[0, 0.28, 0]} castShadow>
            <boxGeometry args={[0.42, 0.52, 0.26]} />
            <meshStandardMaterial color="#2563eb" roughness={0.6} />
          </mesh>

          {/* Hoodie zipper/chest strip */}
          <mesh position={[0, 0.28, 0.135]}>
            <boxGeometry args={[0.08, 0.48, 0.02]} />
            <meshStandardMaterial color="#ffffff" roughness={0.5} />
          </mesh>

          {/* Student Backpack (mounted on back) */}
          <group position={[0, 0.28, -0.18]}>
            <mesh castShadow>
              <boxGeometry args={[0.34, 0.42, 0.18]} />
              <meshStandardMaterial color="#d97706" roughness={0.7} />
            </mesh>
            {/* Backpack pocket */}
            <mesh position={[0, -0.06, -0.1]}>
              <boxGeometry args={[0.26, 0.22, 0.06]} />
              <meshStandardMaterial color="#b45309" roughness={0.8} />
            </mesh>
            {/* Backpack top handle */}
            <mesh position={[0, 0.23, 0.02]}>
              <boxGeometry args={[0.12, 0.04, 0.04]} />
              <meshStandardMaterial color="#1e293b" />
            </mesh>
          </group>

          {/* Neck */}
          <mesh position={[0, 0.58, 0]}>
            <cylinderGeometry args={[0.07, 0.08, 0.1, 12]} />
            <meshStandardMaterial color="#c68642" roughness={0.7} />
          </mesh>

          {/* Head */}
          <group position={[0, 0.74, 0]}>
            {/* Face */}
            <mesh castShadow>
              <boxGeometry args={[0.26, 0.26, 0.26]} />
              <meshStandardMaterial color="#c68642" roughness={0.7} />
            </mesh>
            {/* Stylized Hair */}
            <mesh position={[0, 0.09, -0.02]}>
              <boxGeometry args={[0.28, 0.14, 0.28]} />
              <meshStandardMaterial color="#0f172a" roughness={0.9} />
            </mesh>
            {/* Eyes */}
            <mesh position={[-0.07, 0.02, 0.135]}>
              <boxGeometry args={[0.04, 0.03, 0.02]} />
              <meshBasicMaterial color="#0f172a" />
            </mesh>
            <mesh position={[0.07, 0.02, 0.135]}>
              <boxGeometry args={[0.04, 0.03, 0.02]} />
              <meshBasicMaterial color="#0f172a" />
            </mesh>
          </group>

          {/* Left Arm (shoulder pivot at [0.26, 0.46, 0]) */}
          <group ref={leftArmRef} position={[0.26, 0.46, 0]}>
            {/* Sleeve */}
            <mesh position={[0, -0.18, 0]} castShadow>
              <boxGeometry args={[0.12, 0.36, 0.14]} />
              <meshStandardMaterial color="#1d4ed8" roughness={0.6} />
            </mesh>
            {/* Hand */}
            <mesh position={[0, -0.4, 0]}>
              <sphereGeometry args={[0.06, 8, 8]} />
              <meshStandardMaterial color="#c68642" />
            </mesh>
          </group>

          {/* Right Arm (shoulder pivot at [-0.26, 0.46, 0]) */}
          <group ref={rightArmRef} position={[-0.26, 0.46, 0]}>
            {/* Sleeve */}
            <mesh position={[0, -0.18, 0]} castShadow>
              <boxGeometry args={[0.12, 0.36, 0.14]} />
              <meshStandardMaterial color="#1d4ed8" roughness={0.6} />
            </mesh>
            {/* Hand */}
            <mesh position={[0, -0.4, 0]}>
              <sphereGeometry args={[0.06, 8, 8]} />
              <meshStandardMaterial color="#c68642" />
            </mesh>
          </group>
        </group>

        {/* Left Leg (hip pivot at [0.12, 0.8, 0]) */}
        <group ref={leftLegRef} position={[0.12, 0.8, 0]}>
          {/* Pants */}
          <mesh position={[0, -0.38, 0]} castShadow>
            <boxGeometry args={[0.16, 0.72, 0.18]} />
            <meshStandardMaterial color="#1e293b" roughness={0.8} />
          </mesh>
          {/* Sneaker */}
          <mesh position={[0, -0.74, 0.04]} castShadow>
            <boxGeometry args={[0.17, 0.12, 0.28]} />
            <meshStandardMaterial color="#ffffff" roughness={0.4} />
          </mesh>
        </group>

        {/* Right Leg (hip pivot at [-0.12, 0.8, 0]) */}
        <group ref={rightLegRef} position={[-0.12, 0.8, 0]}>
          {/* Pants */}
          <mesh position={[0, -0.38, 0]} castShadow>
            <boxGeometry args={[0.16, 0.72, 0.18]} />
            <meshStandardMaterial color="#1e293b" roughness={0.8} />
          </mesh>
          {/* Sneaker */}
          <mesh position={[0, -0.74, 0.04]} castShadow>
            <boxGeometry args={[0.17, 0.12, 0.28]} />
            <meshStandardMaterial color="#ffffff" roughness={0.4} />
          </mesh>
        </group>
      </group>

      {/* Floating Navigator Badge */}
      <Html position={[0, 2.3, 0]} center>
        <div
          style={{
            pointerEvents: 'none',
            background: 'rgba(37, 99, 235, 0.92)',
            color: 'white',
            padding: '3px 8px',
            borderRadius: 12,
            fontSize: 11,
            fontWeight: 'bold',
            fontFamily: 'system-ui, sans-serif',
            whiteSpace: 'nowrap',
            boxShadow: '0 2px 8px rgba(0, 0, 0, 0.3)',
            display: 'flex',
            alignItems: 'center',
            gap: 4,
            border: '1.5px solid rgba(255, 255, 255, 0.4)',
          }}
        >
          <span style={{ fontSize: 13 }}>🎒</span>
          <span>{label}</span>
        </div>
      </Html>
    </group>
  );
}
