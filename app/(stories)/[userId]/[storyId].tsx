import React, { useEffect } from 'react';
import { View, StyleSheet } from 'react-native';
import StoryViewerAndroid from '../../../components/ui/StoryViewerAndroid';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { getAllStoryCreators } from '../../../constants/mockStoryData';

export default function SpecificStoryScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  
  // Parse parameters - userId and storyId are route parameters
  const userId = params.userId as string;
  const storyId = params.storyId as string;
  
  // Get all story creators
  const mockStoryUsers = getAllStoryCreators();
  
  // Find user index based on userId
  const initialUserIndex = mockStoryUsers.findIndex(user => 
    user.id === userId || user.username === userId
  );
  
  // Handle navigation in useEffect to avoid setState during render
  useEffect(() => {
    if (initialUserIndex === -1) {
      // User not found, redirect back
      router.back();
    }
  }, [initialUserIndex, router]);
  
  // Return early if user not found, but don't navigate during render
  if (initialUserIndex === -1) {
    return null;
  }

  // Find story index within user's stories
  const user = mockStoryUsers[initialUserIndex];
  const segmentIndex = user.stories.findIndex(story => story.id === storyId);
  
  if (segmentIndex === -1) {
    // Story not found, default to first story
    console.warn(`Story ${storyId} not found for user ${userId}, defaulting to first story`);
  }

  const handleClose = () => {
    router.back();
  };

  const handleUserPress = (userId: string) => {
    // Navigate to correct profile type (user vs designer)
    const user = mockStoryUsers.find(u => u.id === userId);
    if (user) {
      // Check if user is a designer based on isDesigner property or isVerified flag
      const isDesigner = user.isDesigner || user.isVerified;
      if (isDesigner) {
        router.push(`/(creator)/designer/${userId}`);
      } else {
        router.push(`/(creator)/user/${userId}`);
      }
    }
  };

  // Transform story creators to match StoryViewer interface
  const transformedUsers = mockStoryUsers.map(creator => ({
    id: creator.id,
    username: creator.username,
    avatar: creator.avatar,
    segments: creator.stories.map(story => ({
      id: story.id,
      mediaUri: story.uri,
      mediaType: story.type as 'image' | 'video',
      duration: story.durationMs,
      textOverlay: undefined,
    }))
  }));

  return (
    <View style={styles.container}>
      <StoryViewerAndroid
        users={transformedUsers}
        initialUserIndex={initialUserIndex}
        initialSegmentIndex={Math.max(0, segmentIndex)} // Ensure non-negative
        onClose={handleClose}
        onUserPress={handleUserPress}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
});
