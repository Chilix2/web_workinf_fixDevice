import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';

export default function StoriesIndex() {
  const router = useRouter();

  // TODO: This will open first unseen story in feed for current user
  // For now, just show a placeholder
  
  return (
    <View style={styles.container}>
      <Text style={styles.text}>Stories Index - First Unseen Story</Text>
      <Text style={styles.subtext}>This will open the first unseen story</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
    justifyContent: 'center',
    alignItems: 'center',
  },
  text: {
    color: 'white',
    fontSize: 18,
    fontWeight: '600',
  },
  subtext: {
    color: '#666',
    fontSize: 14,
    marginTop: 8,
  },
});


