import React from 'react';
import { View, Text, StyleSheet, Platform } from 'react-native';
import { screenWidth, screenHeight } from '../../utils/screenUtils';

interface PostCardDebugProps {
  postId: string;
  index: number;
  viewState: string;
  isVisible: boolean;
}

export default function PostCardDebug({ postId, index, viewState, isVisible }: PostCardDebugProps) {
  return (
    <View style={styles.debugOverlay}>
      <View style={styles.debugInfo}>
        <Text style={styles.debugText}>🐛 DEBUG</Text>
        <Text style={styles.debugText}>Post: {postId}</Text>
        <Text style={styles.debugText}>Index: {index}</Text>
        <Text style={styles.debugText}>View: {viewState}</Text>
        <Text style={styles.debugText}>Visible: {isVisible ? '✅' : '❌'}</Text>
        <Text style={styles.debugText}>Platform: {Platform.OS}</Text>
        <Text style={styles.debugText}>Screen: {screenWidth}x{screenHeight}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  debugOverlay: {
    position: 'absolute',
    top: 20,
    left: 20,
    zIndex: 9999,
    elevation: 9999,
  },
  debugInfo: {
    backgroundColor: 'rgba(255, 0, 0, 0.8)',
    padding: 8,
    borderRadius: 4,
    minWidth: 150,
  },
  debugText: {
    color: 'white',
    fontSize: 10,
    fontWeight: 'bold',
    lineHeight: 12,
  },
});


