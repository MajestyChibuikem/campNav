import { useState, useEffect, useRef } from 'react';
import { useAppStore } from '../store/appStore';
import { searchPlaces } from '../core/search';
import type { SearchResult } from '../core/search';
import { startGpsTracking } from '../core/positioning/gps';
import { latLngToCampus, campusToThree } from '../core/geo';
import { ResultsList } from './ResultsList';
import { PlaceSheet } from './PlaceSheet';
import campusDataRaw from '../../data/campus.json';
import type { Campus } from '../types/data';

const campusData = campusDataRaw as unknown as Campus;

export function SearchBar() {
  const { 
    searchQuery, setSearchQuery, 
    setSelectedBuildingId, setFlyToPosition,
    selectedPersonId, setSelectedPersonId,
    selectedBuildingId, activeRoute,
    userLocation
  } = useAppStore();
  
  const [results, setResults] = useState<SearchResult[]>([]);
  const [isFocused, setIsFocused] = useState(false);
  const [pendingMyLocation, setPendingMyLocation] = useState(false);
  const searchContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (searchQuery) {
      setResults(searchPlaces(searchQuery));
    } else {
      setResults([]);
    }
  }, [searchQuery]);

  // Click-outside listener to blur search results
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent | TouchEvent) => {
      if (
        searchContainerRef.current && 
        !searchContainerRef.current.contains(event.target as Node)
      ) {
        setIsFocused(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('touchstart', handleClickOutside);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
    };
  }, []);

  // When user location updates and myLocation button was clicked, fly to user location
  useEffect(() => {
    if (pendingMyLocation && userLocation) {
      const campusCoords = latLngToCampus(userLocation.lat, userLocation.lng, campusData.origin);
      const threePos = campusToThree(campusCoords[0], campusCoords[1], 0);
      setFlyToPosition(threePos);
      setPendingMyLocation(false);
    }
  }, [userLocation, pendingMyLocation, setFlyToPosition]);

  const handleSelectResult = (result: SearchResult) => {
    setSearchQuery(''); // clear query to hide dropdown
    setIsFocused(false);
    
    // Set active item for sheet
    if (result.type === 'person') {
      setSelectedPersonId(result.id);
    } else {
      setSelectedPersonId(null);
    }
    
    // Select building and fly to it
    const buildingIdToFocus = result.buildingId || (result.type === 'building' ? result.id : null);
    
    if (buildingIdToFocus) {
      setSelectedBuildingId(buildingIdToFocus);
      
      const b = campusData.buildings.find(b => b.id === buildingIdToFocus);
      if (b) {
        let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
        b.footprint.forEach(p => {
          if (p[0] < minX) minX = p[0];
          if (p[0] > maxX) maxX = p[0];
          if (p[1] < minY) minY = p[1];
          if (p[1] > maxY) maxY = p[1];
        });
        const centerX = (minX + maxX) / 2;
        const centerY = (minY + maxY) / 2;
        
        const threePos = campusToThree(centerX, centerY, 0);
        setFlyToPosition(threePos);
      }
    }
  };

  const handleMyLocation = () => {
    startGpsTracking();
    if (userLocation) {
      const campusCoords = latLngToCampus(userLocation.lat, userLocation.lng, campusData.origin);
      const threePos = campusToThree(campusCoords[0], campusCoords[1], 0);
      setFlyToPosition(threePos);
    } else {
      setPendingMyLocation(true);
    }
  };

  return (
    <>
      <div 
        ref={searchContainerRef}
        style={{
          position: 'absolute',
          top: 20,
          left: '50%',
          transform: 'translateX(-50%)',
          width: '90%',
          maxWidth: 400,
          zIndex: 100,
        }}
      >
        <div style={{
          display: 'flex',
          background: 'white',
          borderRadius: 12,
          boxShadow: '0 4px 16px rgba(0,0,0,0.15)',
          padding: '4px 12px',
          alignItems: 'center'
        }}>
          <span style={{ fontSize: 20, marginRight: 8 }}>🔍</span>
          <input 
            type="text" 
            placeholder="Search buildings, lecturers..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onFocus={() => setIsFocused(true)}
            style={{
              flex: 1,
              border: 'none',
              outline: 'none',
              padding: '12px 0',
              fontSize: 16,
              background: 'transparent',
              color: '#333'
            }}
          />
          {searchQuery && (
            <button 
              onClick={() => {
                setSearchQuery('');
                setSelectedBuildingId(null);
                setSelectedPersonId(null);
                setFlyToPosition(null);
              }}
              style={{
                background: 'none',
                border: 'none',
                fontSize: 18,
                cursor: 'pointer',
                color: '#999',
                padding: '4px 8px'
              }}
            >
              ×
            </button>
          )}
          
          <button 
            onClick={handleMyLocation}
            title="My Location"
            style={{
              background: pendingMyLocation ? '#fef08a' : '#e0f2fe',
              border: 'none',
              borderRadius: '50%',
              width: 36,
              height: 36,
              marginLeft: 8,
              fontSize: 18,
              cursor: 'pointer',
              color: pendingMyLocation ? '#ca8a04' : '#0284c7',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transition: 'all 0.2s'
            }}
          >
            📍
          </button>
        </div>
        
        {isFocused && results.length > 0 && (
          <ResultsList results={results} onSelect={handleSelectResult} />
        )}
      </div>

      {/* Place Sheet */}
      {(selectedBuildingId || selectedPersonId) && !isFocused && !activeRoute && (
        <PlaceSheet />
      )}
    </>
  );
}
