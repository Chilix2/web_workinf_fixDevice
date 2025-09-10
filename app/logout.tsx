import React, { useEffect } from 'react';
import { View, Text, ActivityIndicator, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { signOut } from '../lib/auth';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function LogoutScreen() {
  const router = useRouter();

  useEffect(() => {
    handleLogout();
  }, []);

  const handleLogout = async () => {
    try {
      await signOut();
      // Small delay to ensure state updates
      setTimeout(() => {
        router.replace('/');
      }, 100);
    } catch (error) {
      console.error('Error logging out:', error);
      // Even if there's an error, navigate to splash
      router.replace('/');
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <ActivityIndicator size="large" color="#8B5CF6" />
        <Text style={styles.text}>Logging out...</Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  text: {
    marginTop: 16,
    fontSize: 16,
    color: '#6B7280',
  },
});


