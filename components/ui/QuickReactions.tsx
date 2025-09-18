import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, Dimensions, Animated, Platform } from 'react-native';
import { Text } from 'react-native';

const { width, height } = Dimensions.get('window');

interface QuickReaction {
  emoji: string;
  position: { x: number; y: number };
}

interface QuickReactionsProps {
  reactions: QuickReaction[];
  onReactionComplete: (reaction: QuickReaction) => void;
}

export default function QuickReactions({ reactions, onReactionComplete }: QuickReactionsProps) {
  const animatedValues = useRef<{ [key: string]: Animated.Value }>({});

  useEffect(() => {
    reactions.forEach((reaction, index) => {
      const key = `${reaction.emoji}-${index}`;
      if (!animatedValues.current[key]) {
        animatedValues.current[key] = new Animated.Value(0);
      }

      const animatedValue = animatedValues.current[key];
      
      // Start animation sequence
      Animated.sequence([
        // Fade in and scale up
        Animated.parallel([
          Animated.timing(animatedValue, {
            toValue: 1,
            duration: 200,
            useNativeDriver: Platform.OS !== 'web',
          }),
          Animated.spring(animatedValue, {
            toValue: 1,
            tension: 100,
            friction: 8,
            useNativeDriver: Platform.OS !== 'web',
          }),
        ]),
        // Float up and fade out
        Animated.parallel([
          Animated.timing(animatedValue, {
            toValue: 0,
            duration: 1500,
            useNativeDriver: Platform.OS !== 'web',
          }),
          Animated.timing(animatedValue, {
            toValue: 0,
            duration: 1500,
            useNativeDriver: Platform.OS !== 'web',
          }),
        ]),
      ]).start(() => {
        onReactionComplete(reaction);
      });
    });
  }, [reactions]);

  if (reactions.length === 0) return null;

  return (
    <View style={[styles.container, { pointerEvents: 'none' } as any]}>
      {reactions.map((reaction, index) => {
        const key = `${reaction.emoji}-${index}`;
        const animatedValue = animatedValues.current[key];
        
        if (!animatedValue) return null;

        const translateY = animatedValue.interpolate({
          inputRange: [0, 1],
          outputRange: [0, -100],
        });

        const scale = animatedValue.interpolate({
          inputRange: [0, 0.5, 1],
          outputRange: [0, 1.2, 1],
        });

        const opacity = animatedValue.interpolate({
          inputRange: [0, 0.8, 1],
          outputRange: [0, 1, 0],
        });

        return (
          <Animated.View
            key={key}
            style={[
              styles.reaction,
              {
                left: reaction.position.x - 25,
                top: reaction.position.y - 25,
                transform: [
                  { translateY },
                  { scale },
                ],
                opacity,
              },
            ]}
          >
            <Text style={styles.emoji}>{reaction.emoji}</Text>
          </Animated.View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 1000,
  },
  reaction: {
    position: 'absolute',
    width: 50,
    height: 50,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emoji: {
    fontSize: 40,
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
});
