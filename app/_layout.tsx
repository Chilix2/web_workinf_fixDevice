import { Stack } from 'expo-router';
import { View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { UIProvider } from '../stores/uiStore';
import { UserInteractionProvider } from '../contexts/UserInteractionContext';
import { useEffect } from 'react';
import { Audio } from 'expo-av';
import { logEnvironmentConfig } from '../lib/config';

export default function Layout() {
  // Initialize app configuration and audio
  useEffect(() => {
    // Log environment configuration for debugging
    logEnvironmentConfig();
    
    const configureAudio = async () => {
      try {
        await Audio.setAudioModeAsync({
          allowsRecordingIOS: false,
          staysActiveInBackground: false,
          playsInSilentModeIOS: true, // Allow playback in silent mode on iOS
          shouldDuckAndroid: false, // Don't duck audio on Android
          playThroughEarpieceAndroid: false,
        });
        console.log('✅ Audio configured successfully');
      } catch (error) {
        console.warn('Failed to configure audio mode:', error);
      }
    };

    configureAudio();
  }, []);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <UIProvider>
        <UserInteractionProvider>
          <View style={{ flex: 1, backgroundColor: '#000000' }}>
            <StatusBar style="light" backgroundColor="#000000" />
            <Stack
              screenOptions={{
                headerShown: false,
                contentStyle: { backgroundColor: '#000000' }
              }}
            />
          </View>
        </UserInteractionProvider>
      </UIProvider>
    </GestureHandlerRootView>
  );
}