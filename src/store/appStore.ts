import { create } from 'zustand';

interface AppState {
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  
  selectedBuildingId: string | null;
  setSelectedBuildingId: (id: string | null) => void;
  
  flyToPosition: [number, number, number] | null;
  setFlyToPosition: (pos: [number, number, number] | null) => void;
  
  selectedPersonId: string | null;
  setSelectedPersonId: (id: string | null) => void;
  
  // GPS / User Position
  userLocation: { lat: number, lng: number, accuracy: number } | null;
  setUserLocation: (loc: { lat: number, lng: number, accuracy: number } | null) => void;
  
  userHeading: number | null; // degrees from true north
  setUserHeading: (heading: number | null) => void;

  // Routing
  activeRoute: import('../types/data').NavNode[] | null;
  setActiveRoute: (route: import('../types/data').NavNode[] | null) => void;
}

export const useAppStore = create<AppState>((set) => ({
  searchQuery: '',
  setSearchQuery: (q) => set({ searchQuery: q }),
  
  selectedBuildingId: null,
  setSelectedBuildingId: (id) => set({ selectedBuildingId: id }),
  
  flyToPosition: null,
  setFlyToPosition: (pos) => set({ flyToPosition: pos }),
  
  selectedPersonId: null,
  setSelectedPersonId: (id) => set({ selectedPersonId: id }),
  
  userLocation: null,
  setUserLocation: (loc) => set({ userLocation: loc }),
  
  userHeading: null,
  setUserHeading: (heading) => set({ userHeading: heading }),

  activeRoute: null,
  setActiveRoute: (route) => set({ activeRoute: route }),
}));
