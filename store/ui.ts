import { create } from 'zustand';

// Feature flags
export const UI_OVERLAY_SHEET_V1 = true; // Day 1 feature flag for unified overlay sheets

type OverlayKind = 'none' | 'comments' | 'share';

interface UIState {
  activePostId: string | null;
  overlay: OverlayKind;
  setActivePostId: (id: string | null) => void;
  openOverlay: (kind: OverlayKind, postId?: string | null) => void;
  closeOverlay: () => void;
}

export const useUIStore = create<UIState>((set) => ({
  activePostId: null,
  overlay: 'none',
  
  setActivePostId: (id) => set({ activePostId: id }),
  
  openOverlay: (kind, postId = null) => set({ 
    overlay: kind, 
    activePostId: postId 
  }),
  
  closeOverlay: () => set({ 
    overlay: 'none', 
    activePostId: null 
  }),
}));
