import { useAppStore } from '../store/appStore';
import campusDataRaw from '../../data/campus.json';
import type { Campus } from '../types/data';

const campusData = campusDataRaw as unknown as Campus;

export function DirectionsPanel() {
  const {
    activeRoute,
    routeNotice,
    setActiveRoute,
    setFlyToPosition,
    navWalkState,
    setNavWalkState,
    navSpeed,
    setNavSpeed,
    navProgress,
    isFollowCamera,
    setIsFollowCamera,
  } = useAppStore();

  if (!activeRoute || activeRoute.length === 0) return null;

  // Calculate total route distance
  let totalDistance = 0;
  for (let i = 0; i < activeRoute.length - 1; i++) {
    const p1 = activeRoute[i].position;
    const p2 = activeRoute[i + 1].position;
    totalDistance += Math.sqrt((p1[0] - p2[0]) ** 2 + (p1[1] - p2[1]) ** 2);
  }

  // Determine destination name if available
  const destNode = activeRoute[activeRoute.length - 1];
  let destName = 'Destination';
  if (destNode.buildingId) {
    const b = campusData.buildings.find((x) => x.id === destNode.buildingId);
    if (b) destName = b.name;
  }

  const remainingDist = Math.max(0, Math.round(totalDistance * (1 - navProgress)));
  // Walking speed ~2.2 m/s
  const remainingSeconds = Math.max(0, Math.round(remainingDist / (2.2 * navSpeed)));
  const etaFormatted =
    remainingSeconds < 60
      ? `${remainingSeconds}s`
      : `${Math.ceil(remainingSeconds / 60)} min`;

  const handleToggleWalk = () => {
    if (navWalkState === 'walking') {
      setNavWalkState('paused');
    } else if (navWalkState === 'arrived') {
      // Replay route
      useAppStore.setState({ navProgress: 0 });
      setNavWalkState('walking');
    } else {
      setNavWalkState('walking');
      // Automatically enable follow camera on walk start
      setIsFollowCamera(true);
    }
  };

  const handleExitNavigation = () => {
    setActiveRoute(null);
    setFlyToPosition(null);
    setIsFollowCamera(false);
  };

  return (
    <div
      style={{
        position: 'absolute',
        bottom: 24,
        left: '50%',
        transform: 'translateX(-50%)',
        width: '92%',
        maxWidth: 440,
        background: 'linear-gradient(135deg, #1e3a8a 0%, #2563eb 100%)',
        color: 'white',
        borderRadius: 20,
        boxShadow: '0 8px 32px rgba(30, 58, 138, 0.45)',
        padding: '18px 20px',
        zIndex: 110,
        pointerEvents: 'auto',
        fontFamily: 'system-ui, sans-serif',
        border: '1px solid rgba(255, 255, 255, 0.2)',
        backdropFilter: 'blur(12px)',
      }}
    >
      {/* Top Header: Destination & Remaining Stats */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
        <div>
          <div style={{ fontSize: 12, textTransform: 'uppercase', letterSpacing: 0.8, opacity: 0.8 }}>
            Navigating to
          </div>
          <div style={{ fontSize: 17, fontWeight: 700, marginTop: 2, display: 'flex', alignItems: 'center', gap: 6 }}>
            <span>📍</span>
            <span>{destName}</span>
          </div>
        </div>

        <div style={{ textAlign: 'right' }}>
          <div style={{ fontSize: 24, fontWeight: 800, lineHeight: 1 }}>
            {remainingDist}
            <span style={{ fontSize: 14, fontWeight: 500, marginLeft: 2 }}>m</span>
          </div>
          <div style={{ fontSize: 12, opacity: 0.85, marginTop: 3 }}>
            {navWalkState === 'arrived' ? 'Arrived!' : `ETA: ~${etaFormatted}`}
          </div>
        </div>
      </div>

      {routeNotice && (
        <div
          role="status"
          style={{
            fontSize: 12,
            background: 'rgba(255, 255, 255, 0.15)',
            borderRadius: 8,
            padding: '6px 10px',
            marginBottom: 12,
          }}
        >
          {routeNotice}
        </div>
      )}

      {/* Route Progress Bar */}
      <div
        style={{
          width: '100%',
          height: 6,
          background: 'rgba(255, 255, 255, 0.2)',
          borderRadius: 3,
          overflow: 'hidden',
          marginBottom: 14,
        }}
      >
        <div
          style={{
            height: '100%',
            width: `${Math.min(100, Math.round(navProgress * 100))}%`,
            background: '#60a5fa',
            borderRadius: 3,
            transition: 'width 0.15s ease-out',
          }}
        />
      </div>

      {/* Control Buttons Row */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
        {/* Play/Pause Walk Button */}
        <button
          onClick={handleToggleWalk}
          style={{
            flex: 1,
            background: navWalkState === 'walking' ? '#f59e0b' : '#10b981',
            border: 'none',
            color: 'white',
            padding: '10px 14px',
            borderRadius: 14,
            fontWeight: 700,
            fontSize: 14,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 6,
            boxShadow: '0 4px 12px rgba(0, 0, 0, 0.2)',
            transition: 'all 0.15s ease',
          }}
        >
          {navWalkState === 'walking' && <span>⏸ Pause</span>}
          {navWalkState === 'paused' && <span>▶ Resume</span>}
          {navWalkState === 'idle' && <span>🚶 Start Walk</span>}
          {navWalkState === 'arrived' && <span>🔄 Walk Again</span>}
        </button>

        {/* 3rd Person Follow Camera Toggle */}
        <button
          onClick={() => setIsFollowCamera(!isFollowCamera)}
          style={{
            background: isFollowCamera ? 'rgba(255, 255, 255, 0.35)' : 'rgba(255, 255, 255, 0.15)',
            border: '1px solid rgba(255, 255, 255, 0.3)',
            color: 'white',
            padding: '10px 12px',
            borderRadius: 14,
            fontWeight: 600,
            fontSize: 13,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: 5,
            transition: 'background 0.2s',
          }}
          title={isFollowCamera ? 'Switch to free view' : 'Follow student character'}
        >
          <span>{isFollowCamera ? '🎥' : '🌐'}</span>
          <span>{isFollowCamera ? 'Following' : 'Free View'}</span>
        </button>

        {/* Speed Multiplier Pill */}
        <button
          onClick={() => {
            const nextSpeed = navSpeed === 1 ? 2 : navSpeed === 2 ? 4 : 1;
            setNavSpeed(nextSpeed);
          }}
          style={{
            background: 'rgba(255, 255, 255, 0.15)',
            border: '1px solid rgba(255, 255, 255, 0.3)',
            color: 'white',
            padding: '10px 12px',
            borderRadius: 14,
            fontWeight: 700,
            fontSize: 13,
            cursor: 'pointer',
            minWidth: 46,
            textAlign: 'center',
          }}
          title="Change walking simulation speed"
        >
          {navSpeed}x
        </button>

        {/* Exit Button */}
        <button
          onClick={handleExitNavigation}
          style={{
            background: 'rgba(239, 68, 68, 0.25)',
            border: '1px solid rgba(239, 68, 68, 0.5)',
            color: '#fca5a5',
            padding: '10px 14px',
            borderRadius: 14,
            fontWeight: 700,
            fontSize: 13,
            cursor: 'pointer',
          }}
        >
          ✕
        </button>
      </div>
    </div>
  );
}
