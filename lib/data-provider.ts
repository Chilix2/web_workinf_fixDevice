
/**
 * Unified Data Provider Service Layer
 * 
 * This service layer allows you to swap between mock data and Supabase
 * without rewriting your components. Simply change the NODE_ENV or 
 * USE_MOCK_DATA environment variable to switch data sources.
 */

import { users, posts, stories } from '../constants/mockData';
import { comments } from '../data/comments';
import { supabase } from './supabase';

// ============================================================================
// TYPES & INTERFACES
// ============================================================================

export interface User {
  id: string;
  username: string;
  name?: string;
  avatar?: string;
  isDesigner?: boolean;
  bio?: string;
  followers?: number;
  following?: number;
  posts?: number;
  isVerified?: boolean;
  location?: string;
  website?: string;
}

export interface Post {
  id: string;
  userId: string;
  username: string;
  avatar: string;
  imageUrl: string;
  caption: string;
  upvotes: number;
  downvotes: number;
  commentCount: number;
  shares: number;
  createdAt: string;
  isMustHave: boolean;
  isStory: boolean;
  isLiked: boolean;
  isDisliked: boolean;
  isSuperVoted?: boolean;
  moqStatus?: string;
  tags?: string[];
  mediaType?: 'image' | 'video';
  pexelsVideoId?: number; // For Pexels video integration
}

export interface Story {
  id: string;
  userId: string;
  username: string;
  avatar: string;
  imageUrl: string;
  timestamp: string;
  isViewed?: boolean;
  duration?: number;
}

export interface Comment {
  id: string;
  user: {
    id: string;
    name: string;
    avatar: string;
  };
  content: string;
  timestamp: string;
  likes: number;
  dislikes: number;
  replies: Comment[];
}

export interface CreatePostData {
  imageUrl: string;
  description?: string;
  tags?: string[];
}

export interface CreateStoryData {
  imageUrl: string;
  duration?: number;
}

export interface CreateCommentData {
  postId: string;
  content: string;
  parentId?: string;
}

// ============================================================================
// DATA PROVIDER INTERFACE
// ============================================================================

export interface IDataProvider {
  // User operations
  getUsers(): Promise<User[]>;
  getUserById(id: string): Promise<User | null>;
  getUserByUsername(username: string): Promise<User | null>;
  followUser(userId: string): Promise<void>;
  unfollowUser(userId: string): Promise<void>;
  updateUserProfile(userId: string, data: Partial<User>): Promise<User>;

  // Post operations
  getPosts(): Promise<Post[]>;
  getPostById(id: string): Promise<Post | null>;
  getPostsByUser(userId: string): Promise<Post[]>;
  createPost(data: CreatePostData): Promise<Post>;
  likePost(postId: string): Promise<void>;
  unlikePost(postId: string): Promise<void>;
  dislikePost(postId: string): Promise<void>;
  undislikePost(postId: string): Promise<void>;

  // Story operations
  getStories(): Promise<Story[]>;
  getStoriesByUser(userId: string): Promise<Story[]>;
  createStory(data: CreateStoryData): Promise<Story>;
  markStoryAsViewed(storyId: string): Promise<void>;

  // Comment operations
  getCommentsByPost(postId: string): Promise<Comment[]>;
  createComment(data: CreateCommentData): Promise<Comment>;
  likeComment(commentId: string): Promise<void>;
  unlikeComment(commentId: string): Promise<void>;
}

// ============================================================================
// MOCK DATA PROVIDER IMPLEMENTATION
// ============================================================================

class MockDataProvider implements IDataProvider {
  private mockUsers = [...users];
  private mockPosts = [...posts];
  private mockStories = [...stories];
  private mockComments = [...comments];
  private followingUsers = new Set<string>();

  // User operations
  async getUsers(): Promise<User[]> {
    return this.mockUsers;
  }

  async getUserById(id: string): Promise<User | null> {
    return this.mockUsers.find(user => user.id === id) || null;
  }

  async getUserByUsername(username: string): Promise<User | null> {
    return this.mockUsers.find(user => user.username === username) || null;
  }

  async followUser(userId: string): Promise<void> {
    this.followingUsers.add(userId);
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 100));
  }

  async unfollowUser(userId: string): Promise<void> {
    this.followingUsers.delete(userId);
    await new Promise(resolve => setTimeout(resolve, 100));
  }

  async updateUserProfile(userId: string, data: Partial<User>): Promise<User> {
    const userIndex = this.mockUsers.findIndex(user => user.id === userId);
    if (userIndex === -1) throw new Error('User not found');
    
    this.mockUsers[userIndex] = { ...this.mockUsers[userIndex], ...data };
    return this.mockUsers[userIndex];
  }

  // Post operations
  async getPosts(): Promise<Post[]> {
    return this.mockPosts;
  }

  async getPostById(id: string): Promise<Post | null> {
    return this.mockPosts.find(post => post.id === id) || null;
  }

  async getPostsByUser(userId: string): Promise<Post[]> {
    return this.mockPosts.filter(post => post.userId === userId);
  }

  async createPost(data: CreatePostData): Promise<Post> {
    const newPost: Post = {
      id: `post_${Date.now()}`,
      userId: 'current_user_id', // In real app, get from auth
      username: 'current_user', // In real app, get from auth
      avatar: 'https://example.com/avatar.jpg', // In real app, get from auth
      imageUrl: data.imageUrl,
      caption: data.description || '',
      upvotes: 0,
      downvotes: 0,
      commentCount: 0,
      shares: 0,
      createdAt: new Date().toISOString(),
      isMustHave: false,
      isStory: false,
      isLiked: false,
      isDisliked: false,
      tags: data.tags,
    };
    
    this.mockPosts.unshift(newPost);
    return newPost;
  }

  async likePost(postId: string): Promise<void> {
    const post = this.mockPosts.find(p => p.id === postId);
    if (post) {
      post.isLiked = true;
      post.isDisliked = false;
      post.upvotes += 1;
    }
  }

  async unlikePost(postId: string): Promise<void> {
    const post = this.mockPosts.find(p => p.id === postId);
    if (post && post.isLiked) {
      post.isLiked = false;
      post.upvotes -= 1;
    }
  }

  async dislikePost(postId: string): Promise<void> {
    const post = this.mockPosts.find(p => p.id === postId);
    if (post) {
      post.isDisliked = true;
      post.isLiked = false;
      post.downvotes += 1;
    }
  }

  async undislikePost(postId: string): Promise<void> {
    const post = this.mockPosts.find(p => p.id === postId);
    if (post && post.isDisliked) {
      post.isDisliked = false;
      post.downvotes -= 1;
    }
  }

  // Story operations
  async getStories(): Promise<Story[]> {
    // Convert posts to stories format
    return this.mockStories.map(story => ({
      id: story.id,
      userId: story.userId,
      username: story.username,
      avatar: story.avatar,
      imageUrl: story.imageUrl,
      timestamp: story.createdAt,
      isViewed: false,
      duration: 15000,
    }));
  }

  async getStoriesByUser(userId: string): Promise<Story[]> {
    const userStories = this.mockStories.filter(story => story.userId === userId);
    return userStories.map(story => ({
      id: story.id,
      userId: story.userId,
      username: story.username,
      avatar: story.avatar,
      imageUrl: story.imageUrl,
      timestamp: story.createdAt,
      isViewed: false,
      duration: 15000,
    }));
  }

  async createStory(data: CreateStoryData): Promise<Story> {
    const newStoryPost = {
      id: `story_${Date.now()}`,
      userId: 'current_user_id', // In real app, get from auth
      username: 'current_user', // In real app, get from auth
      avatar: 'https://example.com/avatar.jpg', // In real app, get from auth
      imageUrl: data.imageUrl,
      caption: '',
      upvotes: 0,
      downvotes: 0,
      commentCount: 0,
      shares: 0,
      createdAt: new Date().toISOString(),
      isMustHave: false,
      isStory: true,
      isLiked: false,
      isDisliked: false,
      tags: [],
    };
    
    this.mockStories.unshift(newStoryPost);
    
    // Return as Story format
    return {
      id: newStoryPost.id,
      userId: newStoryPost.userId,
      username: newStoryPost.username,
      avatar: newStoryPost.avatar,
      imageUrl: newStoryPost.imageUrl,
      timestamp: newStoryPost.createdAt,
      duration: data.duration || 15000,
    };
  }

  async markStoryAsViewed(storyId: string): Promise<void> {
    // For mock implementation, we don't need to track viewed status
    // In real app, this would update a viewed_stories table
    console.log(`Story ${storyId} marked as viewed`);
  }

  // Comment operations
  async getCommentsByPost(postId: string): Promise<Comment[]> {
    // For now, return all comments since the existing structure doesn't have postId
    return this.mockComments;
  }

  async createComment(data: CreateCommentData): Promise<Comment> {
    const newComment: Comment = {
      id: `comment_${Date.now()}`,
      user: {
        id: 'current_user_id',
        name: 'current_user',
        avatar: 'https://example.com/avatar.jpg',
      },
      content: data.content,
      timestamp: new Date().toISOString(),
      likes: 0,
      dislikes: 0,
      replies: [],
    };
    
    this.mockComments.push(newComment);
    return newComment;
  }

  async likeComment(commentId: string): Promise<void> {
    const comment = this.mockComments.find(c => c.id === commentId);
    if (comment) {
      comment.likes += 1;
    }
  }

  async unlikeComment(commentId: string): Promise<void> {
    const comment = this.mockComments.find(c => c.id === commentId);
    if (comment && comment.likes > 0) {
      comment.likes -= 1;
    }
  }
}

// ============================================================================
// SUPABASE DATA PROVIDER IMPLEMENTATION
// ============================================================================

class SupabaseDataProvider implements IDataProvider {
  // User operations
  async getUsers(): Promise<User[]> {
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .order('created_at', { ascending: false });
    
    if (error) throw error;
    return data || [];
  }

  async getUserById(id: string): Promise<User | null> {
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('id', id)
      .single();
    
    if (error) return null;
    return data;
  }

  async getUserByUsername(username: string): Promise<User | null> {
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('username', username)
      .single();
    
    if (error) return null;
    return data;
  }

  async followUser(userId: string): Promise<void> {
    const { error } = await supabase
      .from('follows')
      .insert({ 
        follower_id: (await supabase.auth.getUser()).data.user?.id,
        following_id: userId 
      });
    
    if (error) throw error;
  }

  async unfollowUser(userId: string): Promise<void> {
    const { error } = await supabase
      .from('follows')
      .delete()
      .eq('follower_id', (await supabase.auth.getUser()).data.user?.id)
      .eq('following_id', userId);
    
    if (error) throw error;
  }

  async updateUserProfile(userId: string, data: Partial<User>): Promise<User> {
    const { data: updatedUser, error } = await supabase
      .from('users')
      .update(data)
      .eq('id', userId)
      .select()
      .single();
    
    if (error) throw error;
    return updatedUser;
  }

  // Post operations
  async getPosts(): Promise<Post[]> {
    const { data, error } = await supabase
      .from('posts')
      .select(`
        *,
        users (username, avatar)
      `)
      .order('created_at', { ascending: false });
    
    if (error) throw error;
    return data?.map(post => ({
      ...post,
      username: post.users.username,
      avatar: post.users.avatar,
    })) || [];
  }

  async getPostById(id: string): Promise<Post | null> {
    const { data, error } = await supabase
      .from('posts')
      .select(`
        *,
        users (username, avatar)
      `)
      .eq('id', id)
      .single();
    
    if (error) return null;
    return {
      ...data,
      username: data.users.username,
      avatar: data.users.avatar,
    };
  }

  async getPostsByUser(userId: string): Promise<Post[]> {
    const { data, error } = await supabase
      .from('posts')
      .select(`
        *,
        users (username, avatar)
      `)
      .eq('userId', userId)
      .order('created_at', { ascending: false });
    
    if (error) throw error;
    return data?.map(post => ({
      ...post,
      username: post.users.username,
      avatar: post.users.avatar,
    })) || [];
  }

  async createPost(data: CreatePostData): Promise<Post> {
    const user = (await supabase.auth.getUser()).data.user;
    if (!user) throw new Error('User not authenticated');

    const { data: newPost, error } = await supabase
      .from('posts')
      .insert({
        userId: user.id,
        imageUrl: data.imageUrl,
        description: data.description,
        tags: data.tags,
      })
      .select(`
        *,
        users (username, avatar)
      `)
      .single();
    
    if (error) throw error;
    return {
      ...newPost,
      username: newPost.users.username,
      avatar: newPost.users.avatar,
    };
  }

  async likePost(postId: string): Promise<void> {
    const user = (await supabase.auth.getUser()).data.user;
    if (!user) throw new Error('User not authenticated');

    const { error } = await supabase
      .from('post_likes')
      .upsert({ 
        post_id: postId, 
        user_id: user.id,
        is_like: true 
      });
    
    if (error) throw error;
  }

  async unlikePost(postId: string): Promise<void> {
    const user = (await supabase.auth.getUser()).data.user;
    if (!user) throw new Error('User not authenticated');

    const { error } = await supabase
      .from('post_likes')
      .delete()
      .eq('post_id', postId)
      .eq('user_id', user.id);
    
    if (error) throw error;
  }

  async dislikePost(postId: string): Promise<void> {
    const user = (await supabase.auth.getUser()).data.user;
    if (!user) throw new Error('User not authenticated');

    const { error } = await supabase
      .from('post_likes')
      .upsert({ 
        post_id: postId, 
        user_id: user.id,
        is_like: false 
      });
    
    if (error) throw error;
  }

  async undislikePost(postId: string): Promise<void> {
    // Same as unlike for Supabase implementation
    await this.unlikePost(postId);
  }

  // Story operations
  async getStories(): Promise<Story[]> {
    const { data, error } = await supabase
      .from('stories')
      .select(`
        *,
        users (username, avatar)
      `)
      .gte('expires_at', new Date().toISOString())
      .order('created_at', { ascending: false });
    
    if (error) throw error;
    return data?.map(story => ({
      ...story,
      username: story.users.username,
      avatar: story.users.avatar,
    })) || [];
  }

  async getStoriesByUser(userId: string): Promise<Story[]> {
    const { data, error } = await supabase
      .from('stories')
      .select(`
        *,
        users (username, avatar)
      `)
      .eq('userId', userId)
      .gte('expires_at', new Date().toISOString())
      .order('created_at', { ascending: false });
    
    if (error) throw error;
    return data?.map(story => ({
      ...story,
      username: story.users.username,
      avatar: story.users.avatar,
    })) || [];
  }

  async createStory(data: CreateStoryData): Promise<Story> {
    const user = (await supabase.auth.getUser()).data.user;
    if (!user) throw new Error('User not authenticated');

    const expiresAt = new Date();
    expiresAt.setHours(expiresAt.getHours() + 24); // Stories expire after 24 hours

    const { data: newStory, error } = await supabase
      .from('stories')
      .insert({
        userId: user.id,
        imageUrl: data.imageUrl,
        duration: data.duration || 15000,
        expires_at: expiresAt.toISOString(),
      })
      .select(`
        *,
        users (username, avatar)
      `)
      .single();
    
    if (error) throw error;
    return {
      ...newStory,
      username: newStory.users.username,
      avatar: newStory.users.avatar,
    };
  }

  async markStoryAsViewed(storyId: string): Promise<void> {
    const user = (await supabase.auth.getUser()).data.user;
    if (!user) throw new Error('User not authenticated');

    const { error } = await supabase
      .from('story_views')
      .upsert({ 
        story_id: storyId, 
        user_id: user.id,
        viewed_at: new Date().toISOString()
      });
    
    if (error) throw error;
  }

  // Comment operations
  async getCommentsByPost(postId: string): Promise<Comment[]> {
    const { data, error } = await supabase
      .from('comments')
      .select(`
        *,
        users (username, avatar)
      `)
      .eq('postId', postId)
      .order('created_at', { ascending: true });
    
    if (error) throw error;
    return data?.map(comment => ({
      ...comment,
      username: comment.users.username,
      avatar: comment.users.avatar,
    })) || [];
  }

  async createComment(data: CreateCommentData): Promise<Comment> {
    const user = (await supabase.auth.getUser()).data.user;
    if (!user) throw new Error('User not authenticated');

    const { data: newComment, error } = await supabase
      .from('comments')
      .insert({
        postId: data.postId,
        userId: user.id,
        content: data.content,
        parentId: data.parentId,
      })
      .select(`
        *,
        users (username, avatar)
      `)
      .single();
    
    if (error) throw error;
    return {
      ...newComment,
      username: newComment.users.username,
      avatar: newComment.users.avatar,
    };
  }

  async likeComment(commentId: string): Promise<void> {
    const user = (await supabase.auth.getUser()).data.user;
    if (!user) throw new Error('User not authenticated');

    const { error } = await supabase
      .from('comment_likes')
      .upsert({ 
        comment_id: commentId, 
        user_id: user.id 
      });
    
    if (error) throw error;
  }

  async unlikeComment(commentId: string): Promise<void> {
    const user = (await supabase.auth.getUser()).data.user;
    if (!user) throw new Error('User not authenticated');

    const { error } = await supabase
      .from('comment_likes')
      .delete()
      .eq('comment_id', commentId)
      .eq('user_id', user.id);
    
    if (error) throw error;
  }
}

// ============================================================================
// PROVIDER FACTORY & CONFIGURATION
// ============================================================================

import { shouldUseMockData, logConfigInfo } from './config';

/**
 * Data provider factory
 * Returns the appropriate data provider based on configuration
 */
function createDataProvider(): IDataProvider {
  // Log configuration info for debugging
  logConfigInfo();
  
  if (shouldUseMockData()) {
    console.log('🔧 Using Mock Data Provider');
    return new MockDataProvider();
  } else {
    console.log('🚀 Using Supabase Data Provider');
    return new SupabaseDataProvider();
  }
}

// ============================================================================
// EXPORTED API
// ============================================================================

/**
 * Main data provider instance
 * Your components should import and use this
 */
export const dataProvider = createDataProvider();

/**
 * Convenience functions that wrap the data provider
 * These provide a clean API for your components
 */

// User functions
export const getUsers = () => dataProvider.getUsers();
export const getUserById = (id: string) => dataProvider.getUserById(id);
export const getUserByUsername = (username: string) => dataProvider.getUserByUsername(username);
export const followUser = (userId: string) => dataProvider.followUser(userId);
export const unfollowUser = (userId: string) => dataProvider.unfollowUser(userId);
export const updateUserProfile = (userId: string, data: Partial<User>) => 
  dataProvider.updateUserProfile(userId, data);

// Post functions
export const getPosts = () => dataProvider.getPosts();
export const getPostById = (id: string) => dataProvider.getPostById(id);
export const getPostsByUser = (userId: string) => dataProvider.getPostsByUser(userId);
export const createPost = (data: CreatePostData) => dataProvider.createPost(data);
export const likePost = (postId: string) => dataProvider.likePost(postId);
export const unlikePost = (postId: string) => dataProvider.unlikePost(postId);
export const dislikePost = (postId: string) => dataProvider.dislikePost(postId);
export const undislikePost = (postId: string) => dataProvider.undislikePost(postId);

// Story functions
export const getStories = () => dataProvider.getStories();
export const getStoriesByUser = (userId: string) => dataProvider.getStoriesByUser(userId);
export const createStory = (data: CreateStoryData) => dataProvider.createStory(data);
export const markStoryAsViewed = (storyId: string) => dataProvider.markStoryAsViewed(storyId);

// Comment functions
export const getCommentsByPost = (postId: string) => dataProvider.getCommentsByPost(postId);
export const createComment = (data: CreateCommentData) => dataProvider.createComment(data);
export const likeComment = (commentId: string) => dataProvider.likeComment(commentId);
export const unlikeComment = (commentId: string) => dataProvider.unlikeComment(commentId);

// ============================================================================
// USAGE EXAMPLES
// ============================================================================

/*
// In your components, replace direct mock imports with data provider calls:

// OLD WAY (direct mock import):
import { users, posts } from '../constants/mockData';

// NEW WAY (data provider):
import { getUsers, getPosts } from '../lib/data-provider';

// Usage in component:
const MyComponent = () => {
  const [users, setUsers] = useState([]);
  const [posts, setPosts] = useState([]);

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
      }
    };

    loadData();
  }, []);

  // Rest of your component...
};

// For user interactions:
const handleFollowUser = async (userId: string) => {
  try {
    await followUser(userId);
    // Update UI state
  } catch (error) {
    console.error('Failed to follow user:', error);
  }
};

const handleLikePost = async (postId: string) => {
  try {
    await likePost(postId);
    // Update UI state
  } catch (error) {
    console.error('Failed to like post:', error);
  }
};
*/


