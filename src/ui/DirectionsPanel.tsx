import { useAppStore } from '../store/appStore';

export function DirectionsPanel() {
  const { activeRoute, setActiveRoute, setFlyToPosition } = useAppStore();

  if (!activeRoute || activeRoute.length === 0) return null;

  let distance = 0;
  for (let i = 0; i < activeRoute.length - 1; i++) {
    const p1 = activeRoute[i].position;
    const p2 = activeRoute[i+1].position;
    distance += Math.sqrt((p1[0]-p2[0])**2 + (p1[1]-p2[1])**2);
  }

  const handleExitNavigation = () => {
    setActiveRoute(null);
    setFlyToPosition(null);
  };

  return (
    <div style={{
      position: 'absolute',
      bottom: 20,
      left: '50%',
      transform: 'translateX(-50%)',
      width: '90%',
      maxWidth: 400,
      background: '#2563eb', // bright blue for active navigation
      color: 'white',
      borderRadius: 16,
      boxShadow: '0 -4px 20px rgba(37, 99, 235, 0.4)',
      padding: '18px 24px',
      zIndex: 110,
      pointerEvents: 'auto',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between'
    }}>
      <div>
        <div style={{ fontSize: 24, fontWeight: 'bold' }}>
          {Math.round(distance)}m
        </div>
        <div style={{ fontSize: 13, opacity: 0.9 }}>
          Distance to destination
        </div>
      </div>
      
      <button 
        onClick={handleExitNavigation}
        style={{
          background: 'rgba(255, 255, 255, 0.25)',
          border: '1px solid rgba(255, 255, 255, 0.4)',
          color: 'white',
          padding: '8px 18px',
          borderRadius: 20,
          fontWeight: 'bold',
          fontSize: 14,
          cursor: 'pointer',
          transition: 'background 0.2s'
        }}
      >
        Exit
      </button>
    </div>
  );
}
