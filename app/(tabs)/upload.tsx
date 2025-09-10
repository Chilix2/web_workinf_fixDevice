import React, { useEffect } from 'react';
import { useRouter } from 'expo-router';

export default function UploadScreen() {
  const router = useRouter();

  useEffect(() => {
    // Navigate to camera when upload tab is pressed
    router.push('/camera');
  }, []);

  return null;
}