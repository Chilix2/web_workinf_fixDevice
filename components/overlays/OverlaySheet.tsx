import React, { useRef, useEffect, ReactNode } from 'react';
import {
  View,
  StyleSheet,
  Dimensions,
  Animated,
  PanResponder,
  Pressable,
  Platform,
} from 'react-native';
import { BlurView } from 'expo-blur';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

// Bottom sheet configuration - matching Day 1 requirements
const SHEET_HEIGHT_PERCENTAGE = 0.82; // 82% of screen
const MAX_SHEET_HEIGHT = 640; // Cap at 640px
const CLOSE_THRESHOLD_PERCENTAGE = 0.24; // 24% of sheet height
const CLOSE_VELOCITY_THRESHOLD = 1400; // velocityY > 1400

const SHEET_HEIGHT = Math.min(SCREEN_HEIGHT * SHEET_HEIGHT_PERCENTAGE, MAX_SHEET_HEIGHT);
const CLOSE_THRESHOLD = SHEET_HEIGHT * CLOSE_THRESHOLD_PERCENTAGE;

interface OverlaySheetProps {
  isVisible: boolean;
  onClose: () => void;
  children: ReactNode;
  blurIntensity?: number;
  showGrabber?: boolean;
}

const OverlaySheet: React.FC<OverlaySheetProps> = ({
  isVisible,
  onClose,
  children,
  blurIntensity = 80,
  showGrabber = true,
}) => {
  // Animation values
  const translateY = useRef(new Animated.Value(SHEET_HEIGHT)).current;
  const backdropOpacity = useRef(new Animated.Value(0)).current;

  // Animate in on mount/visibility change
  useEffect(() => {
    if (isVisible) {
      Animated.parallel([
        Animated.timing(backdropOpacity, {
          toValue: 1,
          duration: 300,
          useNativeDriver: Platform.OS !== 'web',
        }),
        Animated.spring(translateY, {
          toValue: 0,
          tension: 65,
          friction: 11,
          useNativeDriver: Platform.OS !== 'web',
        }),
      ]).start();
    }
  }, [isVisible]);

  // Handle close with animation
  const handleClose = () => {
    Animated.parallel([
      Animated.timing(backdropOpacity, {
        toValue: 0,
        duration: 200,
        useNativeDriver: Platform.OS !== 'web',
      }),
      Animated.timing(translateY, {
        toValue: SHEET_HEIGHT,
        duration: 250,
        useNativeDriver: Platform.OS !== 'web',
      }),
    ]).start(() => {
      onClose();
    });
  };

  // Create pan responder for drag-down gesture
  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => false,
      onMoveShouldSetPanResponder: (_, gestureState) => {
        // Only respond to downward swipes
        return gestureState.dy > 10 && Math.abs(gestureState.dx) < Math.abs(gestureState.dy);
      },
      onPanResponderGrant: () => {
        // Start gesture
      },
      onPanResponderMove: (_, gestureState) => {
        // Only allow downward movement
        if (gestureState.dy > 0) {
          translateY.setValue(gestureState.dy);
          // Fade backdrop as we drag
          const opacity = 1 - (gestureState.dy / SHEET_HEIGHT);
          backdropOpacity.setValue(Math.max(0, opacity));
        }
      },
      onPanResponderRelease: (_, gestureState) => {
        // If dragged more than 24% of sheet height or velocity > 1400, close
        if (gestureState.dy > CLOSE_THRESHOLD || gestureState.vy > CLOSE_VELOCITY_THRESHOLD) {
          handleClose();
        } else {
          // Snap back to position
          Animated.parallel([
            Animated.spring(translateY, {
              toValue: 0,
              tension: 65,
              friction: 11,
              useNativeDriver: Platform.OS !== 'web',
            }),
            Animated.timing(backdropOpacity, {
              toValue: 1,
              duration: 200,
              useNativeDriver: Platform.OS !== 'web',
            }),
          ]).start();
        }
      },
    })
  ).current;

  if (!isVisible) return null;

  return (
    <>
      {/* Backdrop - pressable to dismiss */}
      <Pressable onPress={handleClose} style={StyleSheet.absoluteFill}>
        <Animated.View 
          style={[
            styles.backdrop,
            {
              opacity: backdropOpacity,
            }
          ]}
        />
      </Pressable>

      {/* Main container with drag gesture */}
      <Animated.View 
        style={[
          styles.container,
          {
            transform: [{ translateY }],
          }
        ]}
        {...panResponder.panHandlers}
      >
        <BlurView intensity={blurIntensity} style={styles.blurContainer}>
          {/* Grabber bar */}
          {showGrabber && (
            <View style={styles.grabberContainer}>
              <View style={styles.grabber} />
            </View>
          )}
          
          {/* Content */}
          <View style={styles.content}>
            {children}
          </View>
        </BlurView>
      </Animated.View>
    </>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    zIndex: 999,
  },
  container: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: SHEET_HEIGHT,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    overflow: 'hidden',
    zIndex: 1000,
  },
  blurContainer: {
    flex: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  grabberContainer: {
    paddingVertical: 12,
    alignItems: 'center',
  },
  grabber: {
    width: 36,
    height: 5,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    borderRadius: 3,
  },
  content: {
    flex: 1,
  },
});

export default OverlaySheet;
