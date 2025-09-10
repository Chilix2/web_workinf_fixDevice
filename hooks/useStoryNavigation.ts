import { useState } from 'react';
import { Post } from '../constants/mockData';

export function useStoryNavigation() {
  const [currentStoryIndex, setCurrentStoryIndex] = useState(0);
  const [isViewingStory, setIsViewingStory] = useState(false);

  const viewStory = (index: number) => {
    setCurrentStoryIndex(index);
    setIsViewingStory(true);
  };

  const closeStory = () => {
    setIsViewingStory(false);
  };

  const goToNextStory = () => {
    setCurrentStoryIndex((prev) => prev + 1);
  };

  const goToPreviousStory = () => {
    setCurrentStoryIndex((prev) => Math.max(0, prev - 1));
  };

  return {
    currentStoryIndex,
    isViewingStory,
    viewStory,
    closeStory,
    goToNextStory,
    goToPreviousStory,
  };
}