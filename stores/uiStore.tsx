import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react';

type OverlayKind = 'none' | 'comments' | 'share';

interface UIState {
  activePostId: string | null;
  overlay: OverlayKind;
  setActivePostId: (id: string | null) => void;
  openOverlay: (kind: OverlayKind, postId?: string | null) => void;
  closeOverlay: () => void;
}

const UIContext = createContext<UIState | undefined>(undefined);

export const UIProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [activePostId, setActivePostId] = useState<string | null>(null);
  const [overlay, setOverlay] = useState<OverlayKind>('none');

  const openOverlay = useCallback((kind: OverlayKind, postId: string | null = null) => {
    setOverlay(kind);
    setActivePostId(postId);
  }, []);

  const closeOverlay = useCallback(() => {
    setOverlay('none');
    setActivePostId(null);
  }, []);

  const value: UIState = {
    activePostId,
    overlay,
    setActivePostId,
    openOverlay,
    closeOverlay,
  };

  return <UIContext.Provider value={value}>{children}</UIContext.Provider>;
};

export const useUIStore = (): UIState => {
  const context = useContext(UIContext);
  if (!context) {
    throw new Error('useUIStore must be used within a UIProvider');
  }
  return context;
};

// For accessing state outside of React components (like in the home.tsx inline functions)
export const getUIState = (): { activePostId: string | null } => {
  // This is a placeholder - in a real app, you'd want to handle this differently
  // For now, we'll return a default state
  return { activePostId: null };
};
