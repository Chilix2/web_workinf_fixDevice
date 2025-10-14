import React, { useEffect, useState } from 'react';
import { Stack, useRouter, usePathname } from 'expo-router';
import { useLocalSearchParams } from 'expo-router';
import { getUserById } from '../../constants/mockData';

export default function CreatorLayout() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const user = getUserById(id as string);
  const [isReady, setIsReady] = useState(false);

  // Wait for router to be ready
  useEffect(() => {
    const timer = setTimeout(() => {
      setIsReady(true);
    }, 100); // Small delay to ensure router is mounted

    return () => clearTimeout(timer);
  }, []);

  // Handle initial routing based on user type
  useEffect(() => {
    if (!isReady || !user || !id || !router) return;
    
    const designerPath = `/(creator)/designer/${id}`;
    const userPath = `/(creator)/user/${id}`;
    
    // Only redirect if we're not already on the correct path
    if (user.isDesigner && !pathname.includes('/designer/')) {
      setTimeout(() => {
        router.replace(designerPath);
      }, 50);
    } else if (!user.isDesigner && !pathname.includes('/user/')) {
      setTimeout(() => {
        router.replace(userPath);
      }, 50);
    }
  }, [isReady, user, id, pathname, router]);

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen 
        name="designer/[id]" 
        options={{ 
          headerShown: false,
          gestureEnabled: false,
        }} 
      />
      <Stack.Screen 
        name="user/[id]" 
        options={{ 
          headerShown: false,
          gestureEnabled: false,
        }} 
      />
    </Stack>
  );
}