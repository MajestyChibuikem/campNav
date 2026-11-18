import { useAppStore } from '../store/appStore';
import campusDataRaw from '../../data/campus.json';
import peopleDataRaw from '../../data/people.json';
import graphDataRaw from '../../data/graph.json';
import type { Campus, Person, GraphData } from '../types/data';
import { latLngToCampus } from '../core/geo';
import { findClosestNode, computeRoute } from '../core/routing';
import { getBuildingIdFromRoom } from '../core/buildingUtils';

const campusData = campusDataRaw as unknown as Campus;
const peopleData = peopleDataRaw as Person[];
const graphData = graphDataRaw as GraphData;

export function PlaceSheet() {
  const { 
    selectedBuildingId, 
    selectedPersonId, 
    userLocation, 
    setActiveRoute, 
    setFlyToPosition,
    setSelectedBuildingId,
    setSelectedPersonId 
  } = useAppStore();

  const building = selectedBuildingId 
    ? campusData.buildings.find(b => b.id === selectedBuildingId) 
    : null;
    
  const person = selectedPersonId 
    ? peopleData.find(p => p.id === selectedPersonId) 
    : null;
  
  // If a person is selected without an explicit building, resolve their building from roomId
  const resolvedBuildingId = building 
    ? building.id 
    : (person ? getBuildingIdFromRoom(person.roomId) : null);
    
  const targetBuilding = resolvedBuildingId 
    ? campusData.buildings.find(b => b.id === resolvedBuildingId) 
    : null;

  // Find people in the selected building
  const peopleInBuilding = targetBuilding 
    ? peopleData.filter(p => p.roomId && getBuildingIdFromRoom(p.roomId) === targetBuilding.id)
    : [];

  const title = person ? person.name : targetBuilding?.name;
  const subtitle = person 
    ? `${person.title}${person.department ? ` • ${person.department}` : ''}`
    : targetBuilding ? `Building` : '';

  const handleClose = () => {
    setSelectedBuildingId(null);
    setSelectedPersonId(null);
    setFlyToPosition(null);
  };

  const handleNavigate = () => {
    let startNode = null;

    if (userLocation) {
      const campusPos = latLngToCampus(userLocation.lat, userLocation.lng, campusData.origin);
      startNode = findClosestNode(graphData, campusPos);
    } else {
      // Default to Faculty Entrance Gate
      startNode = graphData.nodes.find((n) => n.id === 'n_entrance') || graphData.nodes[0];
    }
    
    let goalNodeId: string | null = null;
    if (targetBuilding) {
      const entrance = graphData.nodes.find(n => n.kind === 'entrance' && n.buildingId === targetBuilding.id);
      if (entrance) goalNodeId = entrance.id;
    }

    if (startNode && goalNodeId) {
      const route = computeRoute(graphData, startNode.id, goalNodeId);
      if (route && route.length > 0) {
        setActiveRoute(route);
        // Close place sheet so directions panel shows cleanly
        setSelectedBuildingId(null);
        setSelectedPersonId(null);
      } else {
        alert("Could not find a valid walking route to this building.");
      }
    } else {
      alert("Could not calculate start or destination node.");
    }
  };

  if (!title) return null;

  return (
    <div style={{
      position: 'absolute',
      bottom: 20,
      left: '50%',
      transform: 'translateX(-50%)',
      width: '90%',
      maxWidth: 400,
      background: 'white',
      borderRadius: 16,
      boxShadow: '0 -4px 20px rgba(0,0,0,0.25)',
      padding: 20,
      zIndex: 100,
      pointerEvents: 'auto',
      color: '#1e293b'
    }}>
      {/* Close button */}
      <button 
        onClick={handleClose}
        style={{
          position: 'absolute',
          top: 12,
          right: 14,
          background: '#f1f5f9',
          border: 'none',
          borderRadius: '50%',
          width: 30,
          height: 30,
          fontSize: 16,
          cursor: 'pointer',
          color: '#64748b',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          lineHeight: 1
        }}
        title="Dismiss sheet"
      >
        ✕
      </button>

      <div style={{ display: 'flex', alignItems: 'center', marginBottom: 12, paddingRight: 30 }}>
        <span style={{ fontSize: 32, marginRight: 12 }}>
          {person ? '🧑‍🏫' : '🏢'}
        </span>
        <div>
          <h2 style={{ margin: 0, fontSize: 18, color: '#0f172a' }}>{title}</h2>
          <div style={{ fontSize: 13, color: '#64748b', marginTop: 2 }}>{subtitle}</div>
        </div>
      </div>

      {person && person.officeHours && (
        <div style={{ background: '#f8fafc', padding: 10, borderRadius: 8, marginBottom: 12, fontSize: 13, color: '#334155' }}>
          <strong>Office Hours:</strong> {person.officeHours}
        </div>
      )}

      {person && person.roomId && (
        <div style={{ fontSize: 13, marginBottom: 12, color: '#475569' }}>
          <strong>Room:</strong> {person.roomId} {targetBuilding ? `(${targetBuilding.name})` : ''}
        </div>
      )}

      {!person && peopleInBuilding.length > 0 && (
        <div style={{ marginBottom: 16 }}>
          <div style={{ fontSize: 13, fontWeight: 'bold', marginBottom: 8, color: '#64748b' }}>
            People in this building:
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
            {peopleInBuilding.slice(0, 3).map(p => (
              <span key={p.id} style={{ background: '#e0f2fe', color: '#0369a1', padding: '4px 8px', borderRadius: 12, fontSize: 12, fontWeight: 500 }}>
                {p.name}
              </span>
            ))}
            {peopleInBuilding.length > 3 && (
              <span style={{ background: '#f1f5f9', color: '#475569', padding: '4px 8px', borderRadius: 12, fontSize: 12 }}>
                +{peopleInBuilding.length - 3} more
              </span>
            )}
          </div>
        </div>
      )}

      <button 
        onClick={handleNavigate}
        style={{
          width: '100%',
          padding: 13,
          background: '#2563eb',
          color: 'white',
          border: 'none',
          borderRadius: 10,
          fontSize: 15,
          fontWeight: 'bold',
          cursor: 'pointer',
          boxShadow: '0 2px 8px rgba(37, 99, 235, 0.3)'
        }}
      >
        Navigate Here
      </button>
    </div>
  );
}
