# 🎥 Pexels Video Integration Setup

This guide shows you how to properly embed Pexels videos in your React Native fashion app.

## 🔑 Step 1: Get Your FREE Pexels API Key

1. **Visit**: [https://www.pexels.com/api/](https://www.pexels.com/api/)
2. **Sign up** for a free account
3. **Request API access** - it's completely free!
4. **Copy your API key** (looks like: `563492ad6f917000010000018a1b2c3d4e5f6789`)

## ⚙️ Step 2: Configure Your Project

### Add Environment Variable
Create a `.env` file in your project root:

```bash
# .env
EXPO_PUBLIC_PEXELS_API_KEY=your_actual_api_key_here
```

### Update API Key in Code
In `utils/pexelsApi.ts`, replace `YOUR_PEXELS_API_KEY` with your actual key:

```typescript
const PEXELS_API_KEY = 'your_actual_api_key_here';
```

## 🎬 Step 3: Using Pexels Videos

### Method 1: Use Video ID (Recommended)
```typescript
{
  id: '3',
  imageUrl: 'pexels:4920768', // Pexels video ID
  pexelsVideoId: 4920768,
  mediaType: 'video',
  caption: 'Beautiful fashion video from Pexels!'
}
```

### Method 2: Search for Videos Dynamically
```typescript
import { searchFashionVideos, getRandomFashionVideos } from '../utils/pexelsApi';

// Get fashion videos
const videos = await searchFashionVideos('runway fashion', 10);

// Get random fashion videos
const randomVideos = await getRandomFashionVideos(5);
```

## 🎯 Popular Fashion Video IDs

Here are some great Pexels fashion video IDs you can use:

```typescript
const FASHION_VIDEO_IDS = [
  4920768, // Woman on boat (vertical)
  8431541, // Woman on sofa (vertical)
  3196284, // Fashion week behind scenes
  7579831, // Street style model
  6764358, // Runway fashion show
  5752729, // Fashion photography
  4916142, // Model posing
  3571264, // Designer working
];
```

## 📱 Features Included

✅ **Automatic Quality Selection** - Chooses best quality for mobile
✅ **Vertical Video Priority** - Prefers 9:16 aspect ratio videos
✅ **Thumbnail Support** - Shows poster images in S1 mode
✅ **Attribution** - Automatically credits the videographer
✅ **Error Handling** - Graceful fallbacks if videos fail
✅ **Performance Optimized** - Only plays in fullscreen mode

## 🚀 Benefits Over Direct URLs

| Feature | Direct URLs | Pexels API |
|---------|-------------|------------|
| **Access** | ❌ 403 Forbidden | ✅ Always works |
| **Quality** | ❌ Fixed | ✅ Multiple qualities |
| **Attribution** | ❌ Manual | ✅ Automatic |
| **Thumbnails** | ❌ None | ✅ Built-in |
| **Legal** | ⚠️ Risky | ✅ Compliant |

## 🔧 Troubleshooting

### Video Not Loading?
1. Check your API key is correct
2. Ensure you have internet connection
3. Verify the video ID exists on Pexels
4. Check console for error messages

### 403 Forbidden Error?
- This means you're trying to use direct URLs instead of the API
- Use the Pexels API method instead

### Slow Loading?
- Videos only play in fullscreen mode for performance
- Thumbnails are shown in S1 (initial view)
- This is intentional for better UX

## 📄 License & Attribution

- Pexels videos are **free to use**
- **Attribution is automatic** in our implementation
- Videos are shown with creator credits
- Complies with Pexels license terms

## 🎨 Customization

You can customize the video component in `components/ui/PexelsVideoPost.tsx`:

- Change attribution styling
- Modify loading states
- Add custom error messages
- Adjust video quality selection

---

**Ready to use Pexels videos in your fashion app!** 🎉
