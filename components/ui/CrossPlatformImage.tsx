import React from 'react';
import { Platform } from 'react-native';
import { Image as ExpoImage } from 'expo-image';

// Platform-specific imports
let FastImage: any;
if (Platform.OS !== 'web') {
  try {
    FastImage = require('react-native-fast-image').default;
  } catch (e) {
    // Fallback to expo-image if fast-image is not available
    FastImage = null;
  }
}

interface CrossPlatformImageProps {
  source: { uri: string } | number;
  style?: any;
  resizeMode?: 'contain' | 'cover' | 'stretch' | 'center';
  onLoad?: () => void;
  onError?: () => void;
  priority?: 'low' | 'normal' | 'high';
}

export const CrossPlatformImage: React.FC<CrossPlatformImageProps> = ({
  source,
  style,
  resizeMode = 'cover',
  onLoad,
  onError,
  priority = 'normal'
}) => {
  // Use expo-image for web, FastImage for native if available
  if (Platform.OS === 'web' || !FastImage) {
    return (
      <ExpoImage
        source={source}
        style={style}
        contentFit={resizeMode}
        onLoad={onLoad}
        onError={onError}
        priority={priority}
      />
    );
  }

  // Use FastImage for native platforms
  return (
    <FastImage
      source={source}
      style={style}
      resizeMode={FastImage.resizeMode[resizeMode] || FastImage.resizeMode.cover}
      onLoad={onLoad}
      onError={onError}
      priority={FastImage.priority[priority] || FastImage.priority.normal}
    />
  );
};

export default CrossPlatformImage;
