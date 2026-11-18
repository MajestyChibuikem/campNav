
import { Ground } from './Ground';
import { Buildings } from './Buildings';
import { Paths } from './Paths';
import { RouteLine } from './RouteLine';
import { Cameras } from './Cameras';
import { theme } from './theme';
import { GpsMarker } from './GpsMarker';
import { RouteNavigator } from './RouteNavigator';
import type { Campus } from '../types/data';

interface WorldProps {
  campusData: Campus;
  selectedBuildingId?: string | null;
  flyToPosition?: [number, number, number] | null;
  activeRoute?: import('../types/data').NavNode[] | null;
}

export function World({ campusData, selectedBuildingId, flyToPosition, activeRoute }: WorldProps) {
  return (
    <>
      <color attach="background" args={[theme.skyColor]} />
      <fog attach="fog" args={[theme.fogColor, theme.fogNear, theme.fogFar]} />
      
      <ambientLight intensity={0.4} color={theme.ambientColor} />
      <directionalLight 
        position={[100, 150, 50]} 
        intensity={1.2} 
        color={theme.sunColor} 
        castShadow 
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-far={500}
        shadow-camera-left={-200}
        shadow-camera-right={200}
        shadow-camera-top={200}
        shadow-camera-bottom={-200}
      />

      <Ground />
      <Paths paths={campusData.paths} />
      {activeRoute && activeRoute.length > 0 && <RouteLine route={activeRoute} />}
      <Buildings buildings={campusData.buildings} selectedId={selectedBuildingId} />
      <GpsMarker />
      <RouteNavigator />
      
      <Cameras flyToPosition={flyToPosition} />
    </>
  );
}
