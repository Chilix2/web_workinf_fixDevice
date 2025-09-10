import React from 'react';
import { View, StyleSheet, Animated } from 'react-native';
import * as Animatable from 'react-native-animatable';

type EmojiBurstProps = {
  emoji: string;
  position: { x: number; y: number };
  onComplete: () => void;
};

export default function EmojiBurst({ emoji, position, onComplete }: EmojiBurstProps) {
  return (
    <Animatable.View
      style={[
        styles.container,
        {
          left: position.x - 25,
          top: position.y - 25,
        },
      ]}
      animation={{
        0: {
          scale: 0,
          translateY: 0,
          opacity: 0,
        },
        0.5: {
          scale: 1.5,
          translateY: -20,
          opacity: 1,
        },
        1: {
          scale: 1,
          translateY: -100,
          opacity: 0,
        },
      }}
      duration={1000}
      onAnimationEnd={onComplete}
    >
      <Animated.Text style={styles.emoji}>{emoji}</Animated.Text>
    </Animatable.View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    width: 50,
    height: 50,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emoji: {
    fontSize: 40,
  },
});