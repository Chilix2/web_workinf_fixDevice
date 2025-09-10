import React from 'react';
import { View, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import StoryUploadEnhanced from '../components/ui/StoryUploadEnhanced';

export default function CameraScreen() {
  return (
    <SafeAreaView style={styles.container} edges={[]}>
      <StoryUploadEnhanced />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
});