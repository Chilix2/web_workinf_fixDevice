import React, { useEffect } from 'react';
import { View, StyleSheet, Text, TouchableOpacity } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import StoryViewer from '../../components/ui/StoryViewer';
import { getAllStoryCreators } from '../../constants/mockStoryData';

export default function UserStoryScreen() {
  console.log('🔥🔥🔥 STORY ROUTE LOADED (NO GROUP)! 🔥🔥🔥');
  
  const router = useRouter();
  const params = useLocalSearchParams();
  const userId = params.userId as string;
  
  console.log('📺 StoryViewer: Route params:', { userId, params });
  
  useEffect(() => {
    console.log('🔥🔥🔥 UserStoryScreen MOUNTED - Component is rendering!');
    return () => {
      console.log('🔥🔥🔥 UserStoryScreen UNMOUNTED');
    };
  }, []);
  
  // Get all story creators
  const mockStoryUsers = getAllStoryCreators();
  
  // Find user by ID (with or without prefix)
  const userIndex = mockStoryUsers.findIndex(user => 
    user.id === userId || 
    user.username === userId ||
    user.id === `u_${userId}` ||
    user.id === `d_${userId}`
  );
  
  console.log('📺 StoryViewer: Found user at index:', userIndex);
  console.log('📺 Available users:', mockStoryUsers.map(u => ({ id: u.id, username: u.username })));
  
  if (userIndex === -1) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>Story not found for: {userId}</Text>
        <TouchableOpacity style={styles.button} onPress={() => router.back()}>
          <Text style={styles.buttonText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }
  
  // Transform users for StoryViewer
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
        initialUserIndex={userIndex}
        initialSegmentIndex={0}
        onClose={() => router.back()}
        onUserPress={(userId) => {
          const user = mockStoryUsers.find(u => u.id === userId);
          if (user?.isVerified) {
            router.push(`/(creator)/designer/${userId}`);
          } else {
            router.push(`/(creator)/user/${userId}`);
          }
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  errorText: {
    color: 'white',
    fontSize: 18,
    textAlign: 'center',
    marginTop: 100,
  },
  button: {
    backgroundColor: '#8B5CF6',
    padding: 15,
    margin: 20,
    borderRadius: 10,
  },
  buttonText: {
    color: 'white',
    textAlign: 'center',
    fontWeight: '600',
  },
});
