# 🎯 Enhanced Pexels API Setup - Complete Guide

## ✅ DONE: API Key Configuration

Your Pexels API key is now properly configured:

```bash
# .env file (✅ Created)
EXPO_PUBLIC_PEXELS_API_KEY=lqaGAHcvTs4cD6JFGezXOWr2ct97l8CjqgZjeL2bhrE72o72ckKwPfnT
EXPO_PUBLIC_DATA_SOURCE=mock
```

## 🚀 How to Use - Super Simple!

### 1. Basic Usage in Any Component

```tsx
import { useContent } from '../hooks/useContent';

export const MyPostCard = ({ contentId }) => {
  // 🎯 One hook does everything - auto-detects video vs image!
  const { content, loading, isVideo, isImage, url } = useContent(contentId);
  
  if (loading) return <ActivityIndicator />;
  
  return (
    <View>
      {isVideo && <Video source={{ uri: url }} />}
      {isImage && <Image source={{ uri: url }} />}
    </View>
  );
};
```

### 2. What You Can Pass as `contentId`:

```tsx
// Pexels Video ID (number)
<MyPostCard contentId={6118045} />

// Pexels Photo ID (number)  
<MyPostCard contentId={1234567} />

// Direct Video URL
<MyPostCard contentId="https://example.com/video.mp4" />

// Direct Image URL
<MyPostCard contentId="https://images.pexels.com/photos/123/photo.jpg" />

// Pexels URL (auto-extracts ID)
<MyPostCard contentId="https://www.pexels.com/video/6118045/" />
```

### 3. Advanced Usage with Multiple Content

```tsx
import { useMultipleContent } from '../hooks/useContent';

export const FeedComponent = () => {
  const { contents, loading } = useMultipleContent([6118045, 1234567, 7890123]);
  
  return (
    <ScrollView>
      {contents.map((content, index) => (
        <View key={index}>
          {content?.type === 'video' ? 
            <Video source={{ uri: content.url }} /> :
            <Image source={{ uri: content.url }} />
          }
        </View>
      ))}
    </ScrollView>
  );
};
```

## 🔧 Integration with Existing PostCard

Update your existing `PostCard` component:

```tsx
// BEFORE (manual detection):
const isVideoPost = post.mediaType === 'video' || post.pexelsVideoId;

// AFTER (automatic detection):
const { isVideo, isImage, url } = useContent(post.pexelsVideoId || post.imageUrl);
```

## 🎯 Benefits

1. **Automatic Detection**: No more manual `mediaType` checks
2. **Smart Fallbacks**: Tries video first, then photo, then direct URL
3. **Error Handling**: Built-in error states and loading indicators  
4. **Consistent API**: Same interface for all content types
5. **Performance**: Caches results and avoids duplicate API calls

## 📱 Perfect for Your Use Case

For your Luna Vintage postcards:
- `luna_post_1` with `pexelsVideoId: 6118045` → Automatically detected as video
- `luna_post_2` with image URL → Automatically detected as image
- No more complex detection logic needed!

## 🚀 Ready to Use

Your setup is complete! The API key is configured, utilities are created, and examples are provided. 

Just import `useContent` in any component and pass it a content identifier - it handles the rest automatically!

## 🔍 Debugging

Check the console logs to see the detection process:
- `✅ Fetched Pexels video 6118045: 1920x1080 15s`
- `✅ Content loaded: video pexels_video high`

## 📝 Next Steps

1. Update your existing PostCard to use `useContent`
2. Test with Luna Vintage postcards
3. Enjoy automatic video/image detection! 🎉
