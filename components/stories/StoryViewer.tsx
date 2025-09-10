import React, { useState, useEffect, useRef } from 'react';
import { View, StyleSheet, Dimensions, Text, TouchableOpacity } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useStories, useCurrentCreator, useCurrentStory } from '../../stores/useStoriesContext';
import { Image } from 'expo-image';
import { Volume2, VolumeX } from 'lucide-react-native';
// Video support temporarily disabled due to expo-av deprecation
// import { Video, ResizeMode } from 'expo-av';
import StoryProgress from './StoryProgress';
import StoryHeader from './StoryHeader';
import StoryFooter from './StoryFooter';
import StoryGestures from './StoryGestures';

const { width, height } = Dimensions.get('window');

interface StoryViewerProps {
  username: string;
  initialIndex: number;
  onExit: () => void;
  onJumpTo: (username: string, index: number) => void;
}

export default function StoryViewer({ 
  username, 
  initialIndex, 
  onExit, 
  onJumpTo 
}: StoryViewerProps) {
  const [activeIndex, setActiveIndex] = useState(initialIndex);
  const [isPaused, setIsPaused] = useState(false);
  const [soundMuted, setSoundMuted] = useState(false);
  const [progress, setProgress] = useState(0);
  const [isContainerOpen, setIsContainerOpen] = useState(false);
  const [activeContainer, setActiveContainer] = useState<string | null>(null);
  const [mediaLoadError, setMediaLoadError] = useState(false);
  
  // Timer refs
  const progressTimer = useRef<NodeJS.Timeout | null>(null);
  const storyTimer = useRef<NodeJS.Timeout | null>(null);

  // Global store
  const { 
    setCurrentPosition, 
    markSeen, 
    muteCreator, 
    sendReaction, 
    sendReply,
    queue 
  } = useStories();
  
  const currentCreator = useCurrentCreator();
  const currentStory = useCurrentStory();

  // Instagram-like story timing
  const STORY_DURATION = {
    image: 5000, // 5 seconds for images
    video: 15000, // 15 seconds for videos
  };

  const clearTimers = () => {
    if (progressTimer.current) {
      clearInterval(progressTimer.current);
      progressTimer.current = null;
    }
    if (storyTimer.current) {
      clearTimeout(storyTimer.current);
      storyTimer.current = null;
    }
  };

  const startStoryTimer = () => {
    if (!currentStory || isPaused || !currentStory.type) return;
    
    console.log(`⏱️ STORY TIMER: Starting timer for ${currentStory.type} story, duration: ${STORY_DURATION[currentStory.type] || 5000}ms`);
    
    clearTimers();
    setProgress(0);
    
    const duration = STORY_DURATION[currentStory.type] || 5000; // Fallback duration
    const progressInterval = 50; // Update progress every 50ms for smooth animation
    const progressIncrement = progressInterval / duration;
    
    let currentProgress = 0;
    
    progressTimer.current = setInterval(() => {
      currentProgress += progressIncrement;
      setProgress(Math.min(currentProgress, 1));
      
      if (currentProgress >= 1) {
        console.log('⏱️ STORY TIMER: Story completed, moving to next');
        clearTimers();
        handleNext();
      }
    }, progressInterval);
  };

  const pauseStoryTimer = () => {
    if (progressTimer.current) {
      console.log('⏸️ STORY TIMER: Pausing story timer');
      clearInterval(progressTimer.current);
      progressTimer.current = null;
    }
  };

  const resumeStoryTimer = () => {
    if (!currentStory || !isPaused) return;
    console.log('▶️ STORY TIMER: Resuming story timer');
    
    const duration = STORY_DURATION[currentStory.type];
    const remainingTime = (1 - progress) * duration;
    const progressInterval = 50;
    const progressIncrement = progressInterval / duration;
    
    let currentProgress = progress;
    
    progressTimer.current = setInterval(() => {
      currentProgress += progressIncrement;
      setProgress(Math.min(currentProgress, 1));
      
      if (currentProgress >= 1) {
        clearTimers();
        handleNext();
      }
    }, progressInterval);
  };

  // Find creator and set position
  useEffect(() => {
    if (queue.creators.length > 0) {
      const creatorIndex = queue.creators.findIndex(c => c.username === username);
      if (creatorIndex >= 0) {
        setCurrentPosition(creatorIndex, initialIndex);
      }
      console.log('StoryViewer: Opened for', username, 'at index', initialIndex);
    }
  }, [username, initialIndex, setCurrentPosition, queue.creators.length]);

  // Handle story progression
  const handleNext = () => {
    console.log(`➡️ STORY NAVIGATION: Next story requested from index ${activeIndex}`);
    
    if (!currentCreator || !currentCreator.stories || currentCreator.stories.length === 0) {
      console.log('❌ STORY NAVIGATION: No creator or stories, exiting');
      onExit();
      return;
    }
    
    clearTimers();
    
    const nextStoryIndex = activeIndex + 1;
    if (nextStoryIndex < currentCreator.stories.length) {
      console.log(`➡️ STORY NAVIGATION: Moving to next story ${nextStoryIndex}`);
      setActiveIndex(nextStoryIndex);
      setCurrentPosition(queue.currentCreatorIndex, nextStoryIndex);
      setProgress(0);
    } else {
      // Move to next creator or exit
      const nextCreatorIndex = queue.currentCreatorIndex + 1;
      if (nextCreatorIndex < queue.creators.length) {
        const nextCreator = queue.creators[nextCreatorIndex];
        if (nextCreator && nextCreator.username) {
          console.log(`🔄 STORY NAVIGATION: Moving to next creator: ${nextCreator.username}`);
          onJumpTo(nextCreator.username, 0);
        } else {
          console.log('❌ STORY NAVIGATION: Next creator invalid, exiting');
          onExit();
        }
      } else {
        console.log('🏁 STORY NAVIGATION: Reached end of all creators, exiting');
        onExit();
      }
    }
  };

  const handlePrev = () => {
    console.log(`⬅️ STORY NAVIGATION: Previous story requested from index ${activeIndex}`);
    
    if (!currentCreator || !currentCreator.stories || currentCreator.stories.length === 0) {
      console.log('❌ STORY NAVIGATION: No creator or stories, exiting');
      onExit();
      return;
    }
    
    clearTimers();
    
    if (activeIndex > 0) {
      const prevIndex = activeIndex - 1;
      console.log(`⬅️ STORY NAVIGATION: Moving to previous story ${prevIndex}`);
      setActiveIndex(prevIndex);
      setCurrentPosition(queue.currentCreatorIndex, prevIndex);
      setProgress(0);
    } else {
      // Move to previous creator
      const prevCreatorIndex = queue.currentCreatorIndex - 1;
      if (prevCreatorIndex >= 0) {
        const prevCreator = queue.creators[prevCreatorIndex];
        if (prevCreator && prevCreator.username && prevCreator.stories && prevCreator.stories.length > 0) {
          console.log(`🔄 STORY NAVIGATION: Moving to previous creator: ${prevCreator.username}`);
          onJumpTo(prevCreator.username, prevCreator.stories.length - 1);
        }
      }
    }
  };

  const handlePauseChange = (paused: boolean) => {
    setIsPaused(paused);
    if (paused) {
      pauseStoryTimer();
    } else {
      resumeStoryTimer();
    }
  };

  const handleCloseContainer = () => {
    setIsContainerOpen(false);
    setActiveContainer(null);
    console.log('Container closed - resuming story');
    // Resume story when container closes
    setTimeout(() => setIsPaused(false), 300);
  };

  const handleOpenContainer = (containerType: string) => {
    setIsContainerOpen(true);
    setActiveContainer(containerType);
    setIsPaused(true);
    console.log(`Container opened: ${containerType} - pausing story`);
  };

  const handleSmartDismiss = () => {
    // Auto-dismiss containers when user starts typing or interacting
    if (isContainerOpen) {
      console.log('Smart dismiss - closing container due to user interaction');
      handleCloseContainer();
    }
  };

  const handleSwipeCreator = (direction: 'left' | 'right') => {
    console.log(`🔄 STORY SWIPE: Swiping ${direction} from creator index ${queue.currentCreatorIndex}`);
    
    const currentIndex = queue.currentCreatorIndex;
    let targetIndex = direction === 'left' ? currentIndex + 1 : currentIndex - 1;
    
    if (targetIndex >= 0 && targetIndex < queue.creators.length) {
      const targetCreator = queue.creators[targetIndex];
      if (targetCreator && targetCreator.username && targetCreator.stories && targetCreator.stories.length > 0) {
        console.log(`🔄 STORY SWIPE: Moving to creator: ${targetCreator.username}`);
        onJumpTo(targetCreator.username, 0);
      }
    } else if (direction === 'left' && targetIndex >= queue.creators.length) {
      // Reached end, exit
      console.log('🏁 STORY SWIPE: Reached end of creators, exiting');
      onExit();
    }
  };

  const handleMuteToggle = () => {
    if (currentCreator) {
      setSoundMuted(!soundMuted);
      muteCreator(currentCreator.username, !soundMuted);
    }
  };

  const handleSendReply = async (text: string) => {
    if (currentCreator && currentStory) {
      try {
        await sendReply({
          text,
          storyId: currentStory.id,
          creatorUsername: currentCreator.username,
          timestamp: new Date().toISOString(),
        });
        console.log('Reply sent successfully');
        // Auto-close container after sending reply
        handleCloseContainer();
      } catch (error) {
        console.error('Failed to send reply:', error);
      }
    }
  };

  const handleQuickReact = async (emoji: string) => {
    if (currentCreator && currentStory) {
      try {
        await sendReaction({
          emoji,
          storyId: currentStory.id,
          creatorUsername: currentCreator.username,
          timestamp: new Date().toISOString(),
        });
        console.log('Reaction sent successfully');
        // Auto-close any open containers after reaction
        if (isContainerOpen) {
          setTimeout(() => handleCloseContainer(), 500);
        }
      } catch (error) {
        console.error('Failed to send reaction:', error);
      }
    }
  };

  const handleShare = () => {
    console.log('Share story functionality');
    // TODO: Implement share functionality
  };

  const handleMore = () => {
    console.log('More options functionality');
    // TODO: Implement more options bottom sheet
  };

  const handleLinkPress = () => {
    if (currentStory?.linkUrl) {
      console.log('Opening link:', currentStory.linkUrl);
      // TODO: Open webview or external browser
    }
  };

  const handleProgressTap = (index: number) => {
    if (!currentCreator || !currentCreator.stories || index < 0 || index >= currentCreator.stories.length) {
      return;
    }
    
    clearTimers();
    setActiveIndex(index);
    setCurrentPosition(queue.currentCreatorIndex, index);
    setProgress(0);
    setMediaLoadError(false); // Reset error state for new story
  };

  const handleMediaError = (error: any) => {
    console.error('❌ MEDIA ERROR: Failed to load media:', error);
    setMediaLoadError(true);
    // Continue with story progression even if media fails to load
  };

  const handleMediaLoad = () => {
    console.log('✅ MEDIA: Media loaded successfully');
    setMediaLoadError(false);
  };

  // Start timer when story changes
  useEffect(() => {
    if (currentStory && !isPaused && currentStory.type) {
      const timer = setTimeout(() => {
        startStoryTimer();
      }, 100); // Small delay to ensure proper initialization
      
      return () => {
        clearTimeout(timer);
        clearTimers();
      };
    }
    
    return () => clearTimers();
  }, [currentStory?.id, isPaused]); // Use story ID instead of full object

  // Handle pause/resume
  useEffect(() => {
    if (isPaused) {
      pauseStoryTimer();
    } else if (currentStory) {
      resumeStoryTimer();
    }
  }, [isPaused]);

  // Mark story as seen when it loads
  useEffect(() => {
    if (currentCreator && currentStory && !currentStory.seen) {
      // Mark as seen after a short delay
      const timer = setTimeout(() => {
        markSeen(currentCreator.username, currentStory.id);
      }, 1000);
      
      return () => clearTimeout(timer);
    }
  }, [currentCreator, currentStory, markSeen]);

  // Cleanup on unmount
  useEffect(() => {
    return () => clearTimers();
  }, []);

  if (!currentCreator || !currentStory) {
    return (
      <View style={styles.container}>
        <StatusBar style="light" backgroundColor="black" translucent />
        <View style={styles.centered}>
          <Text style={styles.errorText}>Story not found</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar style="light" backgroundColor="black" translucent />
      
             {/* Story Media */}
       {mediaLoadError ? (
         // Fallback when media fails to load
         <View style={styles.media}>
           <View style={styles.errorOverlay}>
             <Text style={styles.errorText}>📱 Story Content</Text>
             <Text style={styles.errorSubtext}>Tap to continue</Text>
           </View>
         </View>
       ) : currentStory.type === 'video' ? (
         <View style={styles.media}>
           <Image
             source={{ uri: currentStory.uri }}
             style={styles.media}
             contentFit="cover"
             onLoadStart={() => console.log('🎥 VIDEO: Loading video story:', currentStory.uri)}
             onLoad={handleMediaLoad}
             onError={handleMediaError}
           />
           {/* Video overlay - shows video indicator */}
           <View style={styles.videoOverlay}>
             <Text style={styles.videoText}>🎥 Video Story</Text>
             <Text style={styles.videoSubtext}>Duration: 15s</Text>
           </View>
         </View>
       ) : (
         <Image
           source={{ uri: currentStory.uri }}
           style={styles.media}
           contentFit="cover"
           onLoadStart={() => console.log('🖼️ IMAGE: Loading image story:', currentStory.uri)}
           onLoad={handleMediaLoad}
           onError={handleMediaError}
         />
       )}
      
      {/* Progress Bars */}
      <StoryProgress
        count={currentCreator.stories.length}
        activeIndex={activeIndex}
        progress={progress}
        onProgressTap={handleProgressTap}
      />
      
             {/* Header */}
       <StoryHeader
         avatar={currentCreator.avatar}
         username={currentCreator.username}
         muted={soundMuted}
         onMuteToggle={handleMuteToggle}
         onMore={handleMore}
         onExit={onExit}
         onProfilePress={() => {
           console.log('👤 STORY HEADER: Profile pressed for:', currentCreator.username);
           // Route to creator profile page
           onExit(); // Exit story viewer first
           // TODO: Navigate to creator profile page
           // router.push(`/(creator)/${currentCreator.id}`);
         }}
       />
      
             {/* Footer */}
               <StoryFooter
           onSendReply={handleSendReply}
           onQuickReact={handleQuickReact}
           onShare={handleShare}
           onLinkPress={currentStory.linkUrl ? handleLinkPress : undefined}
           linkUrl={currentStory.linkUrl}
           onPauseChange={handlePauseChange}
           onSmartDismiss={handleSmartDismiss}
           onOpenContainer={handleOpenContainer}
           onSharePress={() => {
             console.log('📤 SHARE: Opening share modal');
             // TODO: Implement share modal or navigation
             handleShare();
           }}
         />
      
             {/* Volume Button - 30px above screen center */}
       <TouchableOpacity
         style={styles.volumeButton}
         onPress={handleMuteToggle}
         activeOpacity={0.7}
       >
         {soundMuted ? (
           <VolumeX size={24} color="white" />
         ) : (
           <Volume2 size={24} color="white" />
         )}
       </TouchableOpacity>
       
       {/* Gesture Overlay */}
               <StoryGestures
           onPrev={handlePrev}
           onNext={handleNext}
           onPauseChange={handlePauseChange}
           onSwipeCreator={handleSwipeCreator}
           onExit={onExit}
           onCloseContainer={handleCloseContainer}
           onToggleMute={handleMuteToggle}
         />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
    width,
    height,
  },
  media: {
    ...StyleSheet.absoluteFillObject,
    width,
    height,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorText: {
    color: 'white',
    fontSize: 18,
    fontWeight: '600',
  },
  videoOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.3)',
  },
  videoText: {
    color: 'white',
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  videoSubtext: {
    color: '#ccc',
    fontSize: 16,
  },
  errorOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.8)',
  },
  errorText: {
    color: 'white',
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  errorSubtext: {
    color: '#ccc',
    fontSize: 16,
  },
  volumeButton: {
    position: 'absolute',
    top: height / 2 - 30, // 30px above screen center
    left: width / 2 - 22, // Center horizontally
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 15,
  },
});
