import React, { useEffect } from 'react';
import { View, StyleSheet, Dimensions } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  withSequence,
  withDelay,
  runOnJS,
  interpolate,
  withRepeat,
} from 'react-native-reanimated';
import { EmojiReaction } from '../../types/story';

const { width, height } = Dimensions.get('window');

// Create multiple reaction bursts for full-screen effect (reduced for performance)
const BURST_COUNT = 6; // Reduced from 15 to 6 for better performance
const EMOJI_SIZES = [28, 36, 44]; // Reduced size variations
const BURST_PATTERNS = ['explosion', 'fountain', 'spiral']; // Reduced to 3 most effective patterns

interface EmojiAnimationProps {
  reaction: EmojiReaction;
  onComplete: (id: string) => void;
}

const EmojiAnimation: React.FC<EmojiAnimationProps> = ({ reaction, onComplete }) => {
  const translateY = useSharedValue(0);
  const translateX = useSharedValue(0);
  const scale = useSharedValue(0);
  const opacity = useSharedValue(0);
  const rotation = useSharedValue(0);

  useEffect(() => {
    const pattern = BURST_PATTERNS[Math.floor(Math.random() * BURST_PATTERNS.length)];
    const size = EMOJI_SIZES[Math.floor(Math.random() * EMOJI_SIZES.length)];
    
    // Different animation patterns for full-screen effect
    const startAnimation = () => {
      switch (pattern) {
        case 'explosion':
          // Simplified explosive outward motion
          const angle = Math.random() * 360;
          const distance = 100 + Math.random() * 150; // Reduced distance
          translateX.value = withTiming(Math.cos(angle) * distance, { duration: 1200 }); // Shorter duration
          translateY.value = withTiming(Math.sin(angle) * distance, { duration: 1200 });
          rotation.value = withTiming(180 + Math.random() * 180, { duration: 1200 }); // Less rotation
          break;
          
        case 'fountain':
          // Simplified upward motion
          translateY.value = withTiming(-200 - Math.random() * 100, { duration: 1500 }); // Reduced range and duration
          translateX.value = withTiming((Math.random() - 0.5) * 100, { duration: 1500 });
          rotation.value = withTiming((Math.random() - 0.5) * 90, { duration: 1500 }); // Less rotation
          break;
          
        case 'spiral':
          // Simplified spiral motion
          const spiralRadius = 60 + Math.random() * 80; // Reduced radius
          const spiralAngle = Math.random() * 6.28;
          rotation.value = withTiming(360, { duration: 1200 }); // Single rotation instead of repeat
          translateX.value = withTiming(spiralRadius * Math.cos(spiralAngle), { duration: 1400 });
          translateY.value = withTiming(-150 + spiralRadius * Math.sin(spiralAngle), { duration: 1400 });
          break;
      }
      
      // Common initial pop-in effect
      scale.value = withSpring(1.3, { damping: 8, stiffness: 150 });
      opacity.value = withTiming(1, { duration: 150 });
      
      // Faster fade out with less random timing
      const fadeDelay = 1000 + Math.random() * 400; // Reduced delay and range
      opacity.value = withDelay(
        fadeDelay,
        withTiming(0, { duration: 400 }, (finished) => { // Faster fade duration
          'worklet';
          if (finished) {
            runOnJS(onComplete)(reaction.id);
          }
        })
      );
      
      // Scale down during fade
      scale.value = withDelay(
        fadeDelay,
        withTiming(0.7, { duration: 400 }) // Faster scale animation
      );
    };

    startAnimation();
  }, [reaction.id, onComplete]);

  const animatedStyle = useAnimatedStyle(() => ({
    position: 'absolute',
    left: reaction.x,
    top: reaction.y,
    transform: [
      { translateX: translateX.value },
      { translateY: translateY.value },
      { scale: scale.value },
      { rotate: `${rotation.value}deg` },
    ],
    opacity: opacity.value,
    zIndex: 1000,
  }));

  const dynamicSize = EMOJI_SIZES[Math.floor(Math.random() * EMOJI_SIZES.length)];
  
  return (
    <Animated.Text style={[animatedStyle, { fontSize: dynamicSize }]}>
      {reaction.emoji}
    </Animated.Text>
  );
};

interface EmojiAnimationsProps {
  reactions: EmojiReaction[];
  onReactionComplete: (id: string) => void;
}

const EmojiAnimations: React.FC<EmojiAnimationsProps> = ({ 
  reactions, 
  onReactionComplete 
}) => {
  // Create multiple bursts for full-screen iMessage-style effect
  const createBurstReactions = (originalReaction: EmojiReaction) => {
    const burstReactions = [];
    const centerX = originalReaction.x;
    const centerY = originalReaction.y;
    
    // Create multiple instances of the same emoji with slight position variations
    for (let i = 0; i < BURST_COUNT; i++) {
      burstReactions.push({
        ...originalReaction,
        id: `${originalReaction.id}_burst_${i}`,
        x: centerX + (Math.random() - 0.5) * 100,
        y: centerY + (Math.random() - 0.5) * 100,
      });
    }
    
    return burstReactions;
  };

  return (
    <View style={[StyleSheet.absoluteFill, { pointerEvents: 'none' } as any]}>
      {reactions.map((reaction) => {
        const burstReactions = createBurstReactions(reaction);
        return burstReactions.map((burstReaction) => (
          <EmojiAnimation
            key={burstReaction.id}
            reaction={burstReaction}
            onComplete={onReactionComplete}
          />
        ));
      })}
    </View>
  );
};

export default EmojiAnimations;

