import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { BlurView } from 'expo-blur';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSpring,
  interpolate,
  Extrapolate,
} from 'react-native-reanimated';
import { formatChatTime } from '../../utils/timeFormatters';
import { activeTheme } from '../../constants/themes';
import type { UserChallengeNotificationCardProps } from '../../constants/mockData';
import { getProfileImageStyle } from '../../utils/profileImageUtils';

const CARD_WIDTH = 180;
const CARD_HEIGHT = 220;

export function UserChallengeNotificationCard({
  userAvatar,
  username,
  challengeDescription,
  dcEarned,
  createdAt = new Date().toISOString(),
  isDesigner = false,
}: UserChallengeNotificationCardProps) {
  const router = useRouter();
  const [showPlayText, setShowPlayText] = useState(false);
  
  // Animation values
  const flipProgress = useSharedValue(0);
  const scaleValue = useSharedValue(1);

  const dcText = `+${dcEarned}DC`; // Removed space between number and DC
  
  // Toggle between challenge description and PLAY text every 3 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      setShowPlayText(prev => !prev);
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  // Enhanced animation when showPlayText changes
  useEffect(() => {
    // Scale animation for emphasis
    scaleValue.value = withSpring(showPlayText ? 1.05 : 1, {
      damping: 15,
      stiffness: 150,
    });

    // Flip animation with improved timing
    flipProgress.value = withTiming(showPlayText ? 1 : 0, {
      duration: 600,
    });
  }, [showPlayText, flipProgress, scaleValue]);

  // Render DC boxes with 2px spacing
  const renderDCBoxes = () => {
    const parts = [];
    const text = dcText;
    
    for (let i = 0; i < text.length; i++) {
      const char = text[i];
      
      if (i === text.length - 2 && text.substring(i) === 'DC') {
        // Combine D and C in one box for better visual consistency
        parts.push(
          <View key={`dc-${i}`} style={styles.characterBox}>
            <Text style={styles.characterText}>DC</Text>
          </View>
        );
        break; // Skip the next character since we handled both D and C
      } else {
        // Individual character box
        parts.push(
          <View key={`char-${i}`} style={styles.characterBox}>
            <Text style={styles.characterText}>{char}</Text>
          </View>
        );
      }
    }
    
    return parts;
  };

  // Refined animation styles for better iOS compatibility
  const challengeAnimatedStyle = useAnimatedStyle(() => {
    const opacity = interpolate(
      flipProgress.value,
      [0, 0.5, 1],
      [1, 0, 0],
      Extrapolate.CLAMP
    );

    const rotateX = interpolate(
      flipProgress.value,
      [0, 1],
      [0, 180],
      Extrapolate.CLAMP
    );

    const scale = scaleValue.value;

    return {
      opacity,
      transform: [
        { perspective: 1000 },
        { rotateX: `${rotateX}deg` },
        { scale },
      ],
    };
  });

  const playTextAnimatedStyle = useAnimatedStyle(() => {
    const opacity = interpolate(
      flipProgress.value,
      [0, 0.5, 1],
      [0, 0, 1],
      Extrapolate.CLAMP
    );

    const rotateX = interpolate(
      flipProgress.value,
      [0, 1],
      [180, 360],
      Extrapolate.CLAMP
    );

    const scale = scaleValue.value;

    return {
      opacity,
      transform: [
        { perspective: 1000 },
        { rotateX: `${rotateX}deg` },
        { scale },
      ],
    };
  });

  const handlePlayPress = () => {
    router.push('/dcstore');
  };

  const handleChallengePress = () => {
    router.push('/dcstore');
  };
  
  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <BlurView intensity={20} tint="light" style={StyleSheet.absoluteFill} />
        <View style={styles.content}>
          {/* Static avatar container - moved up */}
          <View style={styles.avatarContainer}>
            <Image source={{ uri: userAvatar }} style={[styles.avatar, getProfileImageStyle({ isDesigner }, 48)]} />
            <View style={styles.onlineIndicator} />
          </View>
          
          {/* Static username - moved up */}
          <Text style={styles.username}>{username}</Text>
          
          {/* Challenge description animation container - moved up and expanded */}
          <View style={styles.challengeContainer}>
            <Animated.View style={[styles.challengeTextWrapper, challengeAnimatedStyle]}>
              <TouchableOpacity onPress={handleChallengePress} style={styles.challengeTouchable} activeOpacity={1}>
                <Text 
                  style={styles.challengeText}
                  numberOfLines={1}
                  ellipsizeMode="tail"
                  adjustsFontSizeToFit={true}
                  minimumFontScale={0.6}
                >
                  {challengeDescription}
                </Text>
              </TouchableOpacity>
            </Animated.View>
            
            <Animated.View style={[styles.challengeTextWrapper, styles.playTextWrapper, playTextAnimatedStyle]}>
              <TouchableOpacity onPress={handlePlayPress} style={styles.playTouchable} activeOpacity={1}>
                <View style={styles.playBackground}>
                  <Text style={styles.playText}>PLAY</Text>
                </View>
              </TouchableOpacity>
            </Animated.View>
          </View>
          
          {/* DC points with 2px spacing */}
          <View style={styles.dcBox}>
            {renderDCBoxes()}
          </View>

          {/* Timestamp moved below DC counter */}
          <Text style={styles.timestamp}>
            {formatChatTime(new Date(createdAt))}
          </Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 15,
    paddingVertical: 0,
    alignItems: 'center',
  },
  card: {
    width: CARD_WIDTH,
    height: CARD_HEIGHT,
    borderTopLeftRadius: CARD_WIDTH / 2,
    borderTopRightRadius: CARD_WIDTH / 2,
    borderBottomLeftRadius: 0,
    borderBottomRightRadius: 0,
    overflow: 'hidden',
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    borderColor: 'rgba(255, 255, 255, 0.2)',
    borderWidth: 1,
  },
  content: {
    flex: 1,
    alignItems: 'center',
    padding: 15,
    justifyContent: 'space-between', // Distribute content evenly
  },
  avatarContainer: {
    position: 'relative',
    marginTop: 5, // Reduced from 10 to move up
  },
  avatar: {
    width: 48,
    height: 48,
  },
  onlineIndicator: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#10B981',
    borderWidth: 2,
    borderColor: 'white',
  },
  username: {
    fontSize: 14,
    fontWeight: '600',
    color: 'white',
    marginTop: 6, // Reduced from 8
    marginBottom: 0, // Removed bottom margin
  },
  // Challenge description animation container - expanded to take more space
  challengeContainer: {
    position: 'relative',
    minHeight: 40, // Increased from 30
    minWidth: 100,
    justifyContent: 'center',
    alignItems: 'center',
    flex: 1, // Take available space
    maxHeight: 60, // Prevent it from getting too large
  },
  // Base wrapper for both text states
  challengeTextWrapper: {
    position: 'absolute',
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
    height: '100%',
    paddingHorizontal: 8,
    paddingVertical: 4,
    backfaceVisibility: 'hidden',
  },
  // Specific wrapper for PLAY text
  playTextWrapper: {
    // No background color here - it's applied to playBackground
  },
  challengeTouchable: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  playTouchable: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  playBackground: {
    backgroundColor: '#DA972E',
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 4,
  },
  challengeText: {
    fontSize: 24,
    fontWeight: '700',
    color: 'white',
    textAlign: 'center',
    paddingHorizontal: 8,
  },
  playText: {
    fontSize: 20,
    fontWeight: '900',
    color: 'white',
    textAlign: 'center',
    textTransform: 'uppercase',
    letterSpacing: 1.5,
  },
  // DC points container with 2px gap between boxes
  dcBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 8, // Added vertical margin for spacing
    gap: 2, // 2px spacing between DC boxes
  },
  // Individual character boxes
  characterBox: {
    backgroundColor: '#DA972E',
    borderRadius: 4,
    alignItems: 'center',
    justifyContent: 'center',
    width: 24,
    height: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    elevation: 2,
  },
  characterText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '900',
    textAlign: 'center',
    lineHeight: 24,
    includeFontPadding: false,
    textAlignVertical: 'center',
  },
  // Timestamp moved to bottom
  timestamp: {
    fontSize: 12,
    fontWeight: '700',
    color: 'rgba(255, 255, 255, 0.6)',
    textAlign: 'center',
    textTransform: 'uppercase',
    marginBottom: 5, // Small bottom margin
  },
});