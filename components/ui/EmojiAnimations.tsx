import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, Dimensions, Animated, Text } from 'react-native';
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
  const translateY = useRef(new Animated.Value(0)).current;
  const translateX = useRef(new Animated.Value(0)).current;
  const scale = useRef(new Animated.Value(0)).current;
  const opacity = useRef(new Animated.Value(0)).current;
  const rotation = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const pattern = BURST_PATTERNS[Math.floor(Math.random() * BURST_PATTERNS.length)];
    const isHeartEmoji = reaction.emoji === '❤️';
    
    // Special iMessage-style animation for heart emoji
    if (isHeartEmoji) {
      // Heart gets special burst effect
      const animations = [
        Animated.spring(scale, {
          toValue: 1.5,
          useNativeDriver: true,
          tension: 100,
          friction: 3,
        }),
        Animated.timing(opacity, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
        }),
      ];

      // Multiple heart bursts
      const heartBurstX = (Math.random() - 0.5) * 200;
      const heartBurstY = -150 - Math.random() * 100;
      
      setTimeout(() => {
        Animated.parallel([
          Animated.timing(translateX, {
            toValue: heartBurstX,
            duration: 1500,
            useNativeDriver: true,
          }),
          Animated.timing(translateY, {
            toValue: heartBurstY,
            duration: 1500,
            useNativeDriver: true,
          }),
          Animated.timing(rotation, {
            toValue: 360,
            duration: 1500,
            useNativeDriver: true,
          }),
        ]).start();
      }, 300);

      Animated.parallel(animations).start();
    } else {
      // Standard animation for other emojis
      const startAnimation = () => {
        switch (pattern) {
          case 'explosion':
            const angle = Math.random() * 360;
            const distance = 100 + Math.random() * 150;
            Animated.parallel([
              Animated.timing(translateX, {
                toValue: Math.cos(angle) * distance,
                duration: 1200,
                useNativeDriver: true,
              }),
              Animated.timing(translateY, {
                toValue: Math.sin(angle) * distance,
                duration: 1200,
                useNativeDriver: true,
              }),
              Animated.timing(rotation, {
                toValue: 180 + Math.random() * 180,
                duration: 1200,
                useNativeDriver: true,
              }),
            ]).start();
            break;
            
          case 'fountain':
            Animated.parallel([
              Animated.timing(translateY, {
                toValue: -200 - Math.random() * 100,
                duration: 1500,
                useNativeDriver: true,
              }),
              Animated.timing(translateX, {
                toValue: (Math.random() - 0.5) * 100,
                duration: 1500,
                useNativeDriver: true,
              }),
              Animated.timing(rotation, {
                toValue: (Math.random() - 0.5) * 90,
                duration: 1500,
                useNativeDriver: true,
              }),
            ]).start();
            break;
            
          case 'spiral':
            const spiralRadius = 60 + Math.random() * 80;
            const spiralAngle = Math.random() * 6.28;
            Animated.parallel([
              Animated.timing(rotation, {
                toValue: 360,
                duration: 1200,
                useNativeDriver: true,
              }),
              Animated.timing(translateX, {
                toValue: spiralRadius * Math.cos(spiralAngle),
                duration: 1400,
                useNativeDriver: true,
              }),
              Animated.timing(translateY, {
                toValue: -150 + spiralRadius * Math.sin(spiralAngle),
                duration: 1400,
                useNativeDriver: true,
              }),
            ]).start();
            break;
        }
        
        // Initial pop-in effect
        Animated.parallel([
          Animated.spring(scale, {
            toValue: 1.3,
            useNativeDriver: true,
            tension: 100,
            friction: 8,
          }),
          Animated.timing(opacity, {
            toValue: 1,
            duration: 150,
            useNativeDriver: true,
          }),
        ]).start();
      };

      startAnimation();
    }
    
        // Fade out animation - reduced to 2 seconds max
        const fadeDelay = isHeartEmoji ? 1500 : 1000;
        setTimeout(() => {
          Animated.parallel([
            Animated.timing(opacity, {
              toValue: 0,
              duration: 500,
              useNativeDriver: true,
            }),
            Animated.timing(scale, {
              toValue: 0.7,
              duration: 500,
              useNativeDriver: true,
            }),
          ]).start((finished) => {
            if (finished) {
              onComplete(reaction.id);
            }
          });
        }, fadeDelay);
  }, [reaction.id, onComplete]);

  const dynamicSize = EMOJI_SIZES[Math.floor(Math.random() * EMOJI_SIZES.length)];
  
  return (
    <Animated.View
      style={[
        {
          position: 'absolute',
          left: reaction.x,
          top: reaction.y,
          zIndex: 1000,
        },
        {
          transform: [
            { translateX },
            { translateY },
            { scale },
            { rotate: rotation.interpolate({
              inputRange: [0, 360],
              outputRange: ['0deg', '360deg'],
            }) },
          ],
          opacity,
        },
      ]}
    >
      <Text style={{ fontSize: dynamicSize }}>
        {reaction.emoji}
      </Text>
    </Animated.View>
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

