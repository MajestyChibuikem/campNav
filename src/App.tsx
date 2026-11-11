
import { useState, useCallback } from 'react';
import { Canvas } from '@react-three/fiber';
import './App.css';
import { World } from './render/World';
import { SearchBar } from './ui/SearchBar';
import { DirectionsPanel } from './ui/DirectionsPanel';
import { WebGLErrorBoundary } from './ui/WebGLErrorBoundary';
import { useAppStore } from './store/appStore';
import campusDataRaw from '../data/campus.json';
import type { Campus } from './types/data';

const campusData = campusDataRaw as unknown as Campus;

function App() {
  const { selectedBuildingId, flyToPosition, activeRoute } = useAppStore();
  const [canvasKey, setCanvasKey] = useState(0);

  const handleRetry = useCallback(() => {
    setCanvasKey((prev) => prev + 1);
  }, []);

  return (
    <div style={{ width: '100vw', height: '100vh', position: 'relative' }}>
      <SearchBar />
      <DirectionsPanel />

      <WebGLErrorBoundary key={canvasKey} onRetry={handleRetry}>
        <Canvas 
          key={canvasKey}
          shadows
          gl={{
            powerPreference: 'high-performance',
            antialias: true,
            preserveDrawingBuffer: false,
          }}
          onCreated={({ gl }) => {
            const canvas = gl.domElement;
            canvas.addEventListener('webglcontextlost', (event) => {
              // Prevent default browser behavior so context can be restored
              event.preventDefault();
              console.warn('WebGL context lost. Waiting for restoration...');
            }, false);

            canvas.addEventListener('webglcontextrestored', () => {
              console.log('WebGL context restored successfully.');
            }, false);
          }}
        >
          <World 
            campusData={campusData} 
            selectedBuildingId={selectedBuildingId} 
            flyToPosition={flyToPosition} 
            activeRoute={activeRoute}
          />
        </Canvas>
      </WebGLErrorBoundary>
    </div>
  );
}

export default App;
