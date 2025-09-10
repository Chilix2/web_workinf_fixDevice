# Data Provider Service Layer Setup

This document explains how to use the unified data provider service layer that allows you to seamlessly switch between mock data and Supabase without rewriting your components.

## 🚀 Quick Start

### 1. **Development Mode (Mock Data)**
```bash
# Set environment variable
EXPO_PUBLIC_DATA_SOURCE=mock

# Or use auto mode (default - uses mock in development)
EXPO_PUBLIC_DATA_SOURCE=auto
```

### 2. **Production Mode (Supabase)**
```bash
# Set environment variables
EXPO_PUBLIC_DATA_SOURCE=supabase
EXPO_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
```

## 📁 File Structure

```
lib/
├── data-provider.ts    # Main service layer
├── config.ts          # Configuration management
└── supabase.ts        # Supabase client (existing)

constants/
├── mockData.ts        # Your existing mock data
└── ...

data/
├── comments.ts        # Your existing comment data
└── ...
```

## 🔧 How It Works

### **Service Layer Architecture**
```typescript
// OLD WAY (direct mock imports):
import { users, posts } from '../constants/mockData';

// NEW WAY (data provider):
import { getUsers, getPosts } from '../lib/data-provider';
```

### **Automatic Switching**
The data provider automatically chooses the right data source:
- **Mock Data**: Fast, works offline, perfect for development
- **Supabase**: Real database, user authentication, production-ready

## 📝 Usage Examples

### **Loading Data in Components**
```typescript
import React, { useState, useEffect } from 'react';
import { getUsers, getPosts, followUser } from '../lib/data-provider';

const MyComponent = () => {
  const [users, setUsers] = useState([]);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        const [usersData, postsData] = await Promise.all([
          getUsers(),
          getPosts()
        ]);
        setUsers(usersData);
        setPosts(postsData);
      } catch (error) {
        console.error('Failed to load data:', error);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  const handleFollowUser = async (userId: string) => {
    try {
      await followUser(userId);
      // Update UI state
      console.log('User followed successfully!');
    } catch (error) {
      console.error('Failed to follow user:', error);
    }
  };

  if (loading) return <Text>Loading...</Text>;

  return (
    <View>
      {/* Your component JSX */}
    </View>
  );
};
```

### **Available Functions**

#### **User Operations**
```typescript
import { 
  getUsers, 
  getUserById, 
  followUser, 
  unfollowUser,
  updateUserProfile 
} from '../lib/data-provider';

// Get all users
const users = await getUsers();

// Get specific user
const user = await getUserById('user123');

// Follow/unfollow
await followUser('user123');
await unfollowUser('user123');

// Update profile
await updateUserProfile('user123', { 
  name: 'New Name', 
  bio: 'Updated bio' 
});
```

#### **Post Operations**
```typescript
import { 
  getPosts, 
  createPost, 
  likePost, 
  dislikePost,
  getPostsByUser 
} from '../lib/data-provider';

// Get all posts
const posts = await getPosts();

// Create new post
const newPost = await createPost({
  imageUrl: 'https://example.com/image.jpg',
  description: 'My awesome post!',
  tags: ['fashion', 'style']
});

// Like/dislike posts
await likePost('post123');
await dislikePost('post123');

// Get user's posts
const userPosts = await getPostsByUser('user123');
```

#### **Story Operations**
```typescript
import { 
  getStories, 
  createStory, 
  markStoryAsViewed 
} from '../lib/data-provider';

// Get all active stories
const stories = await getStories();

// Create new story
const newStory = await createStory({
  imageUrl: 'https://example.com/story.jpg',
  duration: 15000 // 15 seconds
});

// Mark story as viewed
await markStoryAsViewed('story123');
```

#### **Comment Operations**
```typescript
import { 
  getCommentsByPost, 
  createComment, 
  likeComment 
} from '../lib/data-provider';

// Get comments for a post
const comments = await getCommentsByPost('post123');

// Create new comment
const newComment = await createComment({
  postId: 'post123',
  content: 'Great post!',
  parentId: 'comment456' // Optional, for replies
});

// Like comment
await likeComment('comment123');
```

## ⚙️ Configuration Options

### **Environment Variables**

Create a `.env` file in your project root:

```bash
# Data source selection
EXPO_PUBLIC_DATA_SOURCE=auto  # 'mock' | 'supabase' | 'auto'

# Supabase configuration (required for production)
EXPO_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here

# Feature flags
EXPO_PUBLIC_ENABLE_SUPABASE_AUTH=false
EXPO_PUBLIC_ENABLE_MOCK_AUTH=true
EXPO_PUBLIC_ENABLE_ANALYTICS=false
EXPO_PUBLIC_ENABLE_PUSH=false

# Environment
NODE_ENV=development
```

### **Data Source Modes**

1. **`mock`**: Always use mock data
   - ✅ Fast development
   - ✅ Works offline
   - ✅ No database setup needed
   - ❌ Data doesn't persist

2. **`supabase`**: Always use Supabase
   - ✅ Real database
   - ✅ User authentication
   - ✅ Data persistence
   - ❌ Requires internet
   - ❌ Requires Supabase setup

3. **`auto`** (recommended): Smart switching
   - 🔧 **Development**: Uses mock data
   - 🚀 **Production**: Uses Supabase
   - ✅ Best of both worlds

## 🔄 Migration Guide

### **Step 1: Replace Direct Mock Imports**

**Before:**
```typescript
// ❌ Old way - direct imports
import { users } from '../constants/mockData';
import { posts } from '../constants/mockData';

const MyComponent = () => {
  // Direct usage of imported arrays
  return users.map(user => ...);
};
```

**After:**
```typescript
// ✅ New way - data provider
import { getUsers } from '../lib/data-provider';

const MyComponent = () => {
  const [users, setUsers] = useState([]);

  useEffect(() => {
    getUsers().then(setUsers);
  }, []);

  return users.map(user => ...);
};
```

### **Step 2: Update State Management**

**Before:**
```typescript
// ❌ Old way - direct array manipulation
const handleLike = (postId: string) => {
  const updatedPosts = posts.map(post => 
    post.id === postId 
      ? { ...post, isLiked: true, upvotes: post.upvotes + 1 }
      : post
  );
  // Update state...
};
```

**After:**
```typescript
// ✅ New way - service calls
import { likePost } from '../lib/data-provider';

const handleLike = async (postId: string) => {
  try {
    await likePost(postId);
    // Refresh data or update state optimistically
    const updatedPosts = await getPosts();
    setPosts(updatedPosts);
  } catch (error) {
    console.error('Failed to like post:', error);
  }
};
```

## 🛠️ Development Workflow

### **1. Start with Mock Data**
```bash
# Use mock data for fast development
EXPO_PUBLIC_DATA_SOURCE=mock
npm start
```

### **2. Test with Supabase**
```bash
# Switch to Supabase for testing
EXPO_PUBLIC_DATA_SOURCE=supabase
npm start
```

### **3. Deploy with Auto Mode**
```bash
# Auto mode: mock in dev, Supabase in prod
EXPO_PUBLIC_DATA_SOURCE=auto
npm run build
```

## 🔍 Debugging

The data provider logs helpful information:

```
🔧 App Configuration:
   Data Source: mock
   Environment: development
   Supabase Configured: true
📝 Using mock data - perfect for development!
   To switch to Supabase: set EXPO_PUBLIC_DATA_SOURCE=supabase
```

## 📋 TypeScript Support

All functions are fully typed:

```typescript
interface User {
  id: string;
  username: string;
  name?: string;
  avatar?: string;
  isDesigner?: boolean;
  // ... more fields
}

interface Post {
  id: string;
  userId: string;
  imageUrl: string;
  upvotes: number;
  // ... more fields
}

// Functions return proper types
const users: User[] = await getUsers();
const post: Post | null = await getPostById('123');
```

## 🚀 Benefits

1. **🔄 Seamless Switching**: Change data source with one environment variable
2. **⚡ Fast Development**: Mock data works instantly, no database setup
3. **🏗️ Production Ready**: Supabase integration with authentication
4. **🛡️ Type Safe**: Full TypeScript support with proper interfaces
5. **🧪 Easy Testing**: Mock data perfect for unit tests
6. **📱 Offline Support**: Mock data works without internet
7. **🔧 Maintainable**: Single source of truth for data operations

## 🎯 Next Steps

1. **Update your components** to use the data provider functions
2. **Set up environment variables** for your development/production environments
3. **Configure Supabase** when ready for production
4. **Test both modes** to ensure everything works correctly

The data provider is now ready to use! Your components will work identically whether using mock data or Supabase. 🎉
