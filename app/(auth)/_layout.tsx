import { Stack } from 'expo-router';

export default function AuthLayout() {
  
  return (
    <Stack
      screenOptions={{
        headerShown: false,
      }}
    >
      <Stack.Screen name="sign-up" />
      <Stack.Screen name="sign-in" />
      <Stack.Screen name="simple-signin" />
      <Stack.Screen name="simple-signup" />
      <Stack.Screen name="verify-otp" />
      <Stack.Screen name="verification-success" />
    </Stack>
  );
}