import React, { useEffect } from 'react';
import { View, StyleSheet } from 'react-native';
import StoryViewer from '../../components/ui/StoryViewer';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { getAllStoryCreators } from '../../constants/mockStoryData';

export default function UserStoryScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  
  // Parse parameters - userId is the route parameter
  const userId = params.userId as string;
  const segmentIndex = parseInt(params.segmentIndex as string) || 0;
  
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

  const handleClose = () => {
    router.back();
  };

  const handleUserPress = (userId: string) => {
    // Navigate to correct profile type (user vs designer)
    const user = mockStoryUsers.find(u => u.id === userId);
    if (user) {
      if (user.isVerified) { // Designers are verified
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
      <StoryViewer
        users={transformedUsers}
        initialUserIndex={initialUserIndex}
        initialSegmentIndex={segmentIndex}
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
