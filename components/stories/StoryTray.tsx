import React, { useEffect } from 'react';
import { View, ScrollView, TouchableOpacity, Text, StyleSheet } from 'react-native';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useStories } from '../../stores/useStoriesContext';
import { activeTheme } from '../../constants/themes';

interface StoryTrayProps {
  onStoryPress?: (username: string, storyIndex: number) => void;
}

export default function StoryTray({ onStoryPress }: StoryTrayProps) {
  const creators = useStories((state) => state.queue.creators);
  const { fetchStoryQueue, hasUnseenStories } = useStories();
  // Fixed: Use direct import instead of non-existent useTheme hook

  // Fetch stories on mount
  useEffect(() => {
    fetchStoryQueue();
  }, [fetchStoryQueue]);

  const handleStoryPress = (username: string) => {
    console.log('StoryTray: Opening story for:', username);
    if (onStoryPress) {
      onStoryPress(username, 0); // Start with first story
    }
  };

  // Use actual story creators instead of hardcoded current user
  const allCreators = creators;

  return (
    <View style={styles.container}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {allCreators.map((creator) => {
          const hasUnseen = creator.isCurrentUser ? false : hasUnseenStories(creator.username);
          const hasStories = creator.stories && creator.stories.length > 0;
          
          // Determine ring colors based on story state
          let ringColors = ['#E5E7EB', '#E5E7EB']; // Default: no stories
          if (hasStories) {
            if (hasUnseen) {
              ringColors = ['#4ED8CF', '#6A0DAD']; // Unseen: gradient
            } else {
              ringColors = ['#9CA3AF', '#9CA3AF']; // Seen: gray
            }
          }
          
          return (
          <TouchableOpacity
            key={creator.username}
            style={styles.storyItem}
            onPress={() => handleStoryPress(creator.username)}
          >
            <LinearGradient
              colors={ringColors}
              style={styles.storyRing}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            >
              <View style={styles.paddingRing}>
                <Image
                  source={{ uri: creator.avatar }}
                  style={styles.avatar}
                  contentFit="cover"
                />
              </View>
            </LinearGradient>
            <Text style={styles.username} numberOfLines={1}>
              {creator.isCurrentUser ? 'Your story' : creator.username}
            </Text>
          </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingVertical: 16,
    paddingHorizontal: 16,
    backgroundColor: '#000',
  },
  scrollContent: {
    gap: 16,
  },
  storyItem: {
    alignItems: 'center',
    width: 72,
  },
  storyRing: {
    width: 72,
    height: 72,
    borderRadius: 36,
    padding: 3,
    justifyContent: 'center',
    alignItems: 'center',
  },
  paddingRing: {
    width: 66,
    height: 66,
    borderRadius: 33,
    backgroundColor: activeTheme.colors.background, // Fixed: Use direct import
    padding: 3,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
  },
  username: {
    color: 'white',
    fontSize: 12,
    marginTop: 6,
    textAlign: 'center',
    width: 72,
  },
});
