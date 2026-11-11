import { theme } from './theme';

export function Ground() {
  return (
    <group>
      {/* Base campus grass ground */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.1, 0]} receiveShadow>
        <planeGeometry args={[1200, 1200]} />
        <meshStandardMaterial color={theme.groundColor} roughness={0.9} />
      </mesh>
      
      {/* Subtle campus grid alignment lines */}
      <gridHelper 
        args={[1200, 120, theme.gridColor, theme.gridColor]} 
        position={[0, 0.01, 0]} 
      />
    </group>
  );
}
