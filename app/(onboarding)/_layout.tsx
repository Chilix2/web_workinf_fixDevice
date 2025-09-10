import { Stack } from 'expo-router';

export default function OnboardingLayout() {

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        animation: 'slide_from_right',
        gestureEnabled: true,
      }}
    >
      <Stack.Screen name="personal-info-simple" />
      <Stack.Screen name="password-creation" />
      <Stack.Screen name="size-preferences" />
      <Stack.Screen name="size-preferences-simple" />
      <Stack.Screen name="outfit-style-simple" />
      <Stack.Screen name="profile-picture-style" />
      <Stack.Screen name="profile-review" />
      <Stack.Screen name="profile-setup" />
      <Stack.Screen name="completed" />
    </Stack>
  );
}
