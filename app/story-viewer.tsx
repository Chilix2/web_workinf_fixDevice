import React from 'react';
import { View, StyleSheet } from 'react-native';
import StoryViewerAndroid from '../components/ui/StoryViewerAndroid';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { getAllStoryCreators } from '../constants/mockStoryData';

// Use centralized story data to avoid duplicates
const mockStoryUsers = getAllStoryCreators().slice(0, 10); // Get first 10 users for demo

export default function StoryViewerScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  
  // Parse parameters
  const userId = params.userId as string;
  const userIndex = parseInt(params.userIndex as string) || 0;
  const segmentIndex = parseInt(params.segmentIndex as string) || 0;
  
  // Find user index based on userId if provided
  let initialUserIndex = userIndex;
  if (userId) {
    const foundIndex = mockStoryUsers.findIndex(user => user.id === userId);
    if (foundIndex !== -1) {
      initialUserIndex = foundIndex;
    }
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

  return (
    <View style={styles.container}>
      <StoryViewerAndroid
        users={mockStoryUsers}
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