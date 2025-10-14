import { runOnJS, withSpring, withTiming } from 'react-native-reanimated';

/**
 * Utility functions with proper worklet annotations for common animation operations
 * These prevent worklet errors when transitioning from web to native
 */

// Common animation callback with worklet annotation
export const createWorkletCallback = (callback: () => void) => {
  'worklet';
  return () => {
    'worklet';
    runOnJS(callback)();
  };
};

// Spring animation with worklet callback
export const springWithCallback = (
  toValue: number,
  callback?: () => void,
  config?: Parameters<typeof withSpring>[1]
) => {
  'worklet';
  if (callback) {
    return withSpring(toValue, config, () => {
      'worklet';
      runOnJS(callback)();
    });
  }
  return withSpring(toValue, config);
};

// Timing animation with worklet callback
export const timingWithCallback = (
  toValue: number,
  callback?: () => void,
  config?: Parameters<typeof withTiming>[1]
) => {
  'worklet';
  if (callback) {
    return withTiming(toValue, config, () => {
      'worklet';
      runOnJS(callback)();
    });
  }
  return withTiming(toValue, config);
};

// Common gesture handler helpers with worklet annotations
export const createGestureHandlers = () => {
  'worklet';
  
  const onStart = (callback: () => void) => {
    'worklet';
    return () => {
      'worklet';
      runOnJS(callback)();
    };
  };

  const onUpdate = (callback: (event: any) => void) => {
    'worklet';
    return (event: any) => {
      'worklet';
      runOnJS(callback)(event);
    };
  };

  const onEnd = (callback: (event: any) => void) => {
    'worklet';
    return (event: any) => {
      'worklet';
      runOnJS(callback)(event);
    };
  };

  return { onStart, onUpdate, onEnd };
};

// Safe runOnJS wrapper with worklet annotation
export const safeRunOnJS = (callback: (...args: any[]) => void) => {
  'worklet';
  return (...args: any[]) => {
    'worklet';
    runOnJS(callback)(...args);
  };
};

// Animation sequence helpers
export const createAnimationSequence = () => {
  'worklet';
  
  const sequence = (animations: Array<() => void>, callback?: () => void) => {
    'worklet';
    const runNext = (index: number) => {
      'worklet';
      if (index < animations.length) {
        animations[index]();
        // Note: In a real implementation, you'd need to wait for animation completion
        // This is a simplified version for demonstration
      } else if (callback) {
        runOnJS(callback)();
      }
    };
    
    runNext(0);
  };

  return { sequence };
};

// Common interpolation helpers with worklet annotation
export const createInterpolationHelpers = () => {
  'worklet';
  
  const safeInterpolate = (
    value: number,
    inputRange: number[],
    outputRange: number[],
    extrapolate?: 'extend' | 'clamp' | 'identity'
  ) => {
    'worklet';
    // This would use Reanimated's interpolate function in practice
    // For now, it's a placeholder that ensures worklet annotation
    return value;
  };

  return { safeInterpolate };
};
