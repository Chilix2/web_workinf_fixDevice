import React from 'react';
import { StyleSheet, Animated } from 'react-native';
import { activeTheme } from '../../constants/themes';

type ProgressBarProps = {
  active: boolean;
  progress: Animated.Value | number;
};

export default function ProgressBar({ active, progress }: ProgressBarProps) {
  const width = active
    ? progress.interpolate({
        inputRange: [0, 1],
        outputRange: ['0%', '100%'],
      })
    : `${progress * 100}%`;

  return (
    <Animated.View style={[styles.container]}>
      <Animated.View
        style={[
          styles.bar,
          {
            width: typeof progress === 'number' ? `${progress * 100}%` : width,
          },
        ]}
      />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    height: 2,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    borderRadius: 1,
    overflow: 'hidden',
  },
  bar: {
    height: '100%',
    backgroundColor: 'white',
    borderRadius: 1,
  },
});