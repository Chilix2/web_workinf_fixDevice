import React from 'react';
import { View, StyleSheet, Platform, TouchableOpacity } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

interface StoryProgressProps {
  count: number;
  activeIndex: number;
  progress: number;
  onProgressTap?: (index: number) => void;
}

export default function StoryProgress({ count, activeIndex, progress, onProgressTap }: StoryProgressProps) {
  const insets = useSafeAreaInsets();
  
  return (
    <View style={[
      styles.container,
      {
        top: Platform.OS === 'ios' ? insets.top + 10 : 60,
      }
    ]}>
      {Array.from({ length: count }, (_, index) => {
        let backgroundColor = 'rgba(255,255,255,0.3)';
        let progressWidth = '0%';
        
        if (index < activeIndex) {
          // Completed stories
          backgroundColor = 'white';
          progressWidth = '100%';
        } else if (index === activeIndex) {
          // Current story - show progress
          backgroundColor = 'rgba(255,255,255,0.3)';
          progressWidth = `${progress * 100}%`;
        }
        
        return (
          <TouchableOpacity 
            key={index} 
            style={styles.progressBar}
            onPress={() => {
              console.log(`📊 PROGRESS BAR: Tapped story ${index} (current: ${activeIndex})`);
              onProgressTap?.(index);
            }}
            activeOpacity={0.7}
          >
            <View style={[styles.backgroundBar, { backgroundColor }]} />
            {index === activeIndex && (
              <View
                style={[
                  styles.activeProgress,
                  { width: progressWidth },
                ]}
              />
            )}
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    left: 16,
    right: 16,
    flexDirection: 'row',
    gap: 4,
    zIndex: 10,
  },
  progressBar: {
    flex: 1,
    height: 2,
    borderRadius: 1,
    overflow: 'hidden',
    position: 'relative',
  },
  backgroundBar: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    borderRadius: 1,
  },
  activeProgress: {
    position: 'absolute',
    height: '100%',
    backgroundColor: 'white',
    borderRadius: 1,
  },
});