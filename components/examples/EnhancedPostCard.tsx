/**
 * Enhanced PostCard Example - Using Smart Content Detection
 * 
 * This shows how to use the new useContent hook for automatic video/image detection
 * Copy this pattern into your existing PostCard component
 */

import React from 'react';
import { View, Image, Text, ActivityIndicator } from 'react-native';
import { Video, ResizeMode } from 'expo-av';
import { useContent } from '../hooks/useContent';

interface EnhancedPostCardProps {
  // Can be any of these:
  contentId: number | string;  // 6118045 (Pexels video) | "https://example.com/video.mp4" | "https://images.pexels.com/photos/123/photo.jpg"
  title?: string;
  isActive?: boolean;
}

export const EnhancedPostCard: React.FC<EnhancedPostCardProps> = ({ 
  contentId, 
  title = 'Fashion Content',
  isActive = true 
}) => {
  // 🎯 This hook does ALL the magic - automatically detects video vs image
  const { content, loading, error, isVideo, isImage, url, thumbnailUrl } = useContent(contentId);

  // Loading state
  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color="#8B5CF6" />
        <Text>Loading content...</Text>
      </View>
    );
  }

  // Error state
  if (error) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <Text>Error: {error}</Text>
      </View>
    );
  }

  // No content
  if (!content || !url) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <Text>No content available</Text>
      </View>
    );
  }

  return (
    <View style={{ flex: 1 }}>
      {/* 🎥 VIDEO CONTENT */}
      {isVideo && (
        <Video
          source={{ uri: url }}
          style={{ flex: 1 }}
          shouldPlay={isActive}
          isLooping={true}
          isMuted={true}
          resizeMode={ResizeMode.COVER}
          useNativeControls={false}
          // Poster image while loading
          posterSource={thumbnailUrl ? { uri: thumbnailUrl } : undefined}
          posterStyle={{ flex: 1 }}
        />
      )}

      {/* 🖼️ IMAGE CONTENT */}
      {isImage && (
        <Image 
          source={{ uri: url }}
          style={{ flex: 1 }}
          resizeMode="cover"
        />
      )}

      {/* Content Info Overlay */}
      <View style={{ 
        position: 'absolute', 
        bottom: 10, 
        left: 10, 
        backgroundColor: 'rgba(0,0,0,0.7)', 
        padding: 8, 
        borderRadius: 8 
      }}>
        <Text style={{ color: 'white', fontSize: 12 }}>
          {title}
        </Text>
        <Text style={{ color: 'white', fontSize: 10, opacity: 0.8 }}>
          {content.type} • {content.source} • {content.quality}
        </Text>
      </View>
    </View>
  );
};

// 🚀 USAGE EXAMPLES:

// Example 1: Pexels Video ID
// <EnhancedPostCard contentId={6118045} title="Luna's Mirror Moment" />

// Example 2: Pexels Photo ID  
// <EnhancedPostCard contentId={1234567} title="Fashion Photo" />

// Example 3: Direct Video URL
// <EnhancedPostCard contentId="https://example.com/video.mp4" title="Direct Video" />

// Example 4: Direct Image URL
// <EnhancedPostCard contentId="https://images.pexels.com/photos/123/photo.jpg" title="Direct Image" />

// Example 5: Pexels URL (automatically extracts ID)
// <EnhancedPostCard contentId="https://www.pexels.com/video/6118045/" title="Pexels URL" />

export default EnhancedPostCard;
