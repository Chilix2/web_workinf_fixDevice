import { Stack } from 'expo-router';

export default function Layout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="inbox" />
      <Stack.Screen name="profile" />
      <Stack.Screen name="settings" />
      <Stack.Screen name="new" />
      <Stack.Screen name="chat/[id]" />
      <Stack.Screen name="activity" />
    </Stack>
  );
}


