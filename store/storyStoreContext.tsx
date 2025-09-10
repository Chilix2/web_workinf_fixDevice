// Web-compatible story store using React Context instead of Zustand
import React, { createContext, useContext, useState, useCallback } from 'react';
import { StorySettings } from '../types/story';

interface StoryStoreState {
  storySettings: StorySettings;
  updateStorySettings: (settings: StorySettings) => void;
}

const defaultSettings: StorySettings = {
  privacy: {
    hideFromContacts: [],
    shareWithOnly: [],
    allowReplies: 'everyone',
    allowSharing: true,
    hideViewCount: false,
  },
  interactions: {
    allowReactions: true,
    allowMessages: true,
    allowMentions: true,
  },
};

const StoryStoreContext = createContext<StoryStoreState | undefined>(undefined);

export const StoryStoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [storySettings, setStorySettings] = useState<StorySettings>(defaultSettings);

  const updateStorySettings = useCallback((settings: StorySettings) => {
    setStorySettings(settings);
  }, []);

  return (
    <StoryStoreContext.Provider value={{ storySettings, updateStorySettings }}>
      {children}
    </StoryStoreContext.Provider>
  );
};

export const useStoryStore = () => {
  const context = useContext(StoryStoreContext);
  if (!context) {
    throw new Error('useStoryStore must be used within a StoryStoreProvider');
  }
  return context;
};


