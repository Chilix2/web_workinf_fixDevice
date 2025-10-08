import React, { useEffect } from 'react';
import { Stack, useRouter, usePathname } from 'expo-router';
import { useLocalSearchParams } from 'expo-router';
import { getUserById } from '../../constants/mockData';

export default function CreatorLayout() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const user = getUserById(id as string);

  // Handle initial routing based on user type
  useEffect(() => {
    if (!user || !id) return;
    
    const designerPath = `/(creator)/designer/${id}`;
    const userPath = `/(creator)/user/${id}`;
    
    // Only redirect if we're not already on the correct path
    if (user.isDesigner && !pathname.includes('/designer/')) {
      router.replace(designerPath);
    } else if (!user.isDesigner && !pathname.includes('/user/')) {
      router.replace(userPath);
    }
  }, [user, id, pathname, router]);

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