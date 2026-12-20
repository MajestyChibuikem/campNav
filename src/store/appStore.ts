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
  /** Optional note shown with the active route (e.g. why it starts where it does). */
  routeNotice: string | null;
  setActiveRoute: (route: import('../types/data').NavNode[] | null, notice?: string | null) => void;

  // Student Navigator Character
  navWalkState: 'idle' | 'walking' | 'paused' | 'arrived';
  setNavWalkState: (state: 'idle' | 'walking' | 'paused' | 'arrived') => void;

  navSpeed: number; // 1 = normal (~2 m/s), 2 = fast, 4 = preview
  setNavSpeed: (speed: number) => void;

  navProgress: number; // 0 to 1
  setNavProgress: (p: number) => void;

  isFollowCamera: boolean;
  setIsFollowCamera: (follow: boolean) => void;

  characterPosition: [number, number, number] | null;
  setCharacterPosition: (pos: [number, number, number] | null) => void;

  characterHeading: number; // radians around Y
  setCharacterHeading: (heading: number) => void;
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
  routeNotice: null,
  setActiveRoute: (route, notice = null) => set({
    activeRoute: route,
    routeNotice: route ? notice : null,
    navWalkState: 'idle',
    navProgress: 0,
    characterPosition: null
  }),

  navWalkState: 'idle',
  setNavWalkState: (navWalkState) => set({ navWalkState }),

  navSpeed: 1,
  setNavSpeed: (navSpeed) => set({ navSpeed }),

  navProgress: 0,
  setNavProgress: (navProgress) => set({ navProgress }),

  isFollowCamera: false,
  setIsFollowCamera: (isFollowCamera) => set({ isFollowCamera }),

  characterPosition: null,
  setCharacterPosition: (characterPosition) => set({ characterPosition }),

  characterHeading: 0,
  setCharacterHeading: (characterHeading) => set({ characterHeading }),
}));
