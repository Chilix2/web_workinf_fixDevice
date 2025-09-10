import React, { useRef, useState } from 'react';
import { View, StyleSheet, Dimensions } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';

interface StoryGesturesProps {
  onPrev: () => void;
  onNext: () => void;
  onPauseChange: (paused: boolean) => void;
  onSwipeCreator: (direction: 'left' | 'right') => void;
  onExit: () => void;
  onCloseContainer?: () => void;
  onToggleMute?: () => void;
}

export default function StoryGestures({ 
  onPrev, 
  onNext, 
  onPauseChange, 
  onSwipeCreator, 
  onExit,
  onCloseContainer,
  onToggleMute
}: StoryGesturesProps) {
  const [lastTapTime, setLastTapTime] = useState(0);
  const [doubleTapActive, setDoubleTapActive] = useState(false);
  const screenWidth = Dimensions.get('window').width;
  const screenHeight = Dimensions.get('window').height;
  
  const tapGesture = Gesture.Tap()
    .numberOfTaps(1)
    .onStart(() => {
      console.log('🖱️ TAP GESTURE: Started');
    })
    .onEnd((event) => {
      try {
        const { x, y } = event;
        const currentTime = Date.now();
        
        console.log(`🖱️ TAP GESTURE: Ended at (${x}, ${y})`);
        
        // Double tap detection (300ms threshold)
        if (currentTime - lastTapTime < 300) {
          setDoubleTapActive(true);
          console.log('❤️ DOUBLE TAP: Like story activated');
          setTimeout(() => setDoubleTapActive(false), 1000);
          return;
        }
        setLastTapTime(currentTime);
        
        // Smart tap zones with visual feedback
        if (x < screenWidth * 0.3) {
          console.log('⬅️ TAP LEFT: Previous story');
          onPrev();
        } else if (x > screenWidth * 0.7) {
          console.log('➡️ TAP RIGHT: Next story');
          onNext();
        } else {
          console.log('⏸️ TAP CENTER: Toggle pause/play');
          onPauseChange?.(true);
          setTimeout(() => onPauseChange?.(false), 2000);
        }
      } catch (error) {
        console.error('❌ TAP GESTURE ERROR:', error);
      }
    });

  // Long press gesture disabled due to crashes - use tap and hold instead
  // const longPressGesture = Gesture.LongPress()
  //   .minDuration(300)
  //   .onStart(() => {
  //     onPauseChange(true);
  //   })
  //   .onEnd(() => {
  //     onPauseChange(false);
  //   });

  const panGesture = Gesture.Pan()
    .onStart(() => {
      console.log('🖐️ PAN GESTURE: Started - pausing story');
      onPauseChange?.(true);
    })
    .onUpdate((event) => {
      const { translationX, translationY } = event;
      
      // Smart swipe detection with visual feedback
      if (Math.abs(translationY) > 20) {
        console.log('⬇️ PAN UPDATE: Swiping down - exit indicator');
      }
      
      if (Math.abs(translationX) > 20) {
        console.log('↔️ PAN UPDATE: Swiping horizontally - creator change indicator');
      }
    })
    .onEnd((event) => {
      try {
        const { translationX, translationY, velocityX, velocityY } = event;
        
        console.log(`🖐️ PAN GESTURE: Ended - translation(${translationX.toFixed(1)}, ${translationY.toFixed(1)}), velocity(${velocityX.toFixed(1)}, ${velocityY.toFixed(1)})`);
        
        // Smart exit detection with velocity
        if (translationY > 80 || (translationY > 50 && Math.abs(velocityY) > 500)) {
          console.log('🚪 PAN EXIT: Swipe down detected - exiting story');
          onExit();
          return;
        }
        
        // Smart creator change with velocity
        if (Math.abs(translationX) > 40 || (Math.abs(translationX) > 20 && Math.abs(velocityX) > 300)) {
          const direction = translationX > 0 ? 'right' : 'left';
          console.log(`🔄 PAN CREATOR: Swipe ${direction} detected - changing creator`);
          onSwipeCreator(direction);
        }
        
        // Resume story after swipe
        console.log('▶️ PAN RESUME: Resuming story after swipe');
        setTimeout(() => onPauseChange?.(false), 500);
      } catch (error) {
        console.error('❌ PAN GESTURE ERROR:', error);
        onPauseChange?.(false);
      }
    });

  // Long press gesture for pause
  const longPressGesture = Gesture.LongPress()
    .minDuration(200)
    .onStart(() => {
      console.log('⏸️ LONG PRESS: Started - pausing story');
      onPauseChange?.(true);
    })
    .onEnd(() => {
      console.log('▶️ LONG PRESS: Ended - resuming story');
      onPauseChange?.(false);
    });

  // Pinch and rotation gestures removed - not supported in current version
  // Future: implement when supported gestures are available

  const composedGesture = Gesture.Simultaneous(
    tapGesture,
    panGesture,
    longPressGesture
  );

  return (
    <GestureDetector gesture={composedGesture}>
      <View style={styles.gestureOverlay} />
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  gestureOverlay: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 5,
  },
});