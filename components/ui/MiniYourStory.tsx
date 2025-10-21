import React from 'react';
import { View, TouchableOpacity, Text, StyleSheet, Platform } from 'react-native';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import Svg, { Circle, Defs, LinearGradient as SvgLinearGradient, Stop } from 'react-native-svg';

interface MiniYourStoryProps {
  user: {
    id?: string;
    username: string;
    avatar: string;
    name?: string;
    isCurrentUser?: boolean;
  };
  size: number;
  hasStories: boolean;
  onPress: () => void;
  onAddStory?: () => void;
}

export default function MiniYourStory({ 
  user, 
  size, 
  hasStories, 
  onPress, 
  onAddStory 
}: MiniYourStoryProps) {
  const ringSize = size + 6; // Ring is slightly larger than image
  const ringThickness = 2;
  
  // MiniYourStory component initialized

  const renderStoryRing = () => {
    if (!hasStories) return null;

    return (
      <Svg width={ringSize} height={ringSize} style={{ position: 'absolute' }}>
        <Defs>
          <SvgLinearGradient id="storyGradient" x1="90%" y1="25%" x2="10%" y2="75%">
            <Stop offset="0%" stopColor="#947CC4" />
            <Stop offset="33%" stopColor="#AF7EE7" />
            <Stop offset="66%" stopColor="#E6E6FA" />
            <Stop offset="100%" stopColor="#C0C0C0" />
          </SvgLinearGradient>
        </Defs>
        <Circle
          cx={ringSize / 2}
          cy={ringSize / 2}
          r={(ringSize - ringThickness) / 2}
          stroke="url(#storyGradient)"
          strokeWidth={ringThickness}
          fill="none"
        />
      </Svg>
    );
  };

  return (
    <TouchableOpacity
      onPress={() => {
        if (Platform.OS !== 'web') {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        }
        onPress();
      }}
      hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
      accessibilityRole="button"
      accessibilityLabel={hasStories ? "Your story" : "Add your story"}
      accessibilityHint={hasStories ? "Double tap to view your story" : "Double tap to create a story"}
      style={[styles.container, { width: size, height: size }]}
      activeOpacity={0.7}
    >
      <View style={styles.avatarContainer}>
        {/* Story Ring */}
        {renderStoryRing()}
        
        {/* Avatar Image */}
        <View style={[styles.imageContainer, { width: size, height: size, borderRadius: size / 2 }]}>
          <Image
            source={{ uri: user.avatar }}
            style={[styles.image, { width: size, height: size, borderRadius: size / 2 }]}
            contentFit="cover"
            transition={300}
          />
        </View>

        {/* Add Story Button - Only show when no stories */}
        {!hasStories && onAddStory && (
          <TouchableOpacity
            onPress={() => {
              if (Platform.OS !== 'web') {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              }
              onAddStory();
            }}
            hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
            accessibilityRole="button"
            accessibilityLabel="Add story button"
            style={[styles.addButton, {
              width: size * 0.5625, // 18px for 32px avatar
              height: size * 0.5625,
              borderRadius: size * 0.28125,
              bottom: -size * 0.0625, // -2px for 32px avatar
              right: -size * 0.0625,
            }]}
            activeOpacity={0.7}
          >
            <Text style={[styles.addButtonText, { 
              fontSize: size * 0.375, // 12px for 32px avatar
              lineHeight: size * 0.375,
            }]}>
              +
            </Text>
          </TouchableOpacity>
        )}
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarContainer: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
  imageContainer: {
    overflow: 'hidden',
    backgroundColor: '#f0f0f0',
  },
  image: {
    backgroundColor: 'transparent',
  },
  addButton: {
    position: 'absolute',
    backgroundColor: '#833AB4',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  addButtonText: {
    color: '#FFFFFF',
    fontWeight: '700',
    textAlign: 'center',
  },
});
