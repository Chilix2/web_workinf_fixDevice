import React from 'react';
import { View, StyleSheet, Platform, StatusBar } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import StoryViewer from '../../../components/stories/StoryViewer';
import StoryErrorBoundary from '../../../components/stories/StoryErrorBoundary';

export default function StoryViewerScreen() {
  const router = useRouter();
  const { username, storyId } = useLocalSearchParams();
  const insets = useSafeAreaInsets();

  const handleExit = () => {
    router.back();
  };

  const handleJumpTo = (targetUsername: string, index: number) => {
    router.replace(`/(stories)/${targetUsername}/${index}`);
  };

  return (
    <View style={[
      styles.container,
      {
        paddingTop: Platform.OS === 'ios' ? 0 : StatusBar.currentHeight || 0,
      }
    ]}>
      <StoryErrorBoundary onError={handleExit}>
        <StoryViewer
          username={username as string}
          initialIndex={parseInt(storyId as string) || 0}
          onExit={handleExit}
          onJumpTo={handleJumpTo}
        />
      </StoryErrorBoundary>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
});
