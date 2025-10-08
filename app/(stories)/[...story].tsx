import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';

export default function StoryPage() {
  const { story } = useLocalSearchParams();
  const router = useRouter();

  // story will be an array like ['userId', 'storyId'] for /stories/user1/story1
  const [userId, storyId] = Array.isArray(story) ? story : [story];

  // Redirect to the proper story route structure
  React.useEffect(() => {
    if (userId && storyId) {
      router.replace(`/(stories)/${userId}/${storyId}`);
    } else if (userId) {
      // If only userId provided, redirect to first story
      router.replace(`/(stories)/${userId}/1`);
    }
  }, [userId, storyId, router]);

  return (
    <View style={styles.container}>
      <Text style={styles.text}>Loading story...</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#000',
  },
  text: {
    color: '#fff',
    fontSize: 16,
  },
});


