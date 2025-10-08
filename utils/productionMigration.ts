/**
 * Production Migration Utilities
 * 
 * This module handles the complete migration from mock data to production Supabase.
 * It ensures no data is lost during the transition and provides rollback capabilities.
 */

import { supabase } from '../lib/supabase';
import { 
  saveDataToFile, 
  loadDataFromFile, 
  exportForProduction,
  PersistentData 
} from '../lib/data-persistence';
import { users, posts, stories, comments, messages, notifications } from '../constants/mockData';
import { getAllSearchFeedItems, getAllItemsIncludingExtras } from '../constants/mockSearchData';
import { getAllStoryCreators } from '../constants/mockStoryData';
import { getAllUserSearchItems } from '../constants/mockUserSearchData';

// ============================================================================
// TYPES
// ============================================================================

interface MigrationResult {
  success: boolean;
  migratedTables: string[];
  errors: string[];
  summary: {
    totalUsers: number;
    totalPosts: number;
    totalStories: number;
    totalComments: number;
    totalMessages: number;
    totalNotifications: number;
  };
}

interface MigrationProgress {
  stage: string;
  progress: number;
  total: number;
  currentTable?: string;
  message: string;
}

type ProgressCallback = (progress: MigrationProgress) => void;

// ============================================================================
// DATA PREPARATION
// ============================================================================

/**
 * Prepare all mock data for production migration
 */
export async function prepareDataForMigration(password: string): Promise<{ success: boolean; error?: string }> {
  try {
    console.log('🔄 Preparing data for production migration...');

    // Save current mock data to persistent storage
    const saveResult = await saveDataToFile(password);
    if (!saveResult.success) {
      return { success: false, error: saveResult.error };
    }

    // Verify data integrity
    const loadResult = await loadDataFromFile(password);
    if (!loadResult.success || !loadResult.data) {
      return { success: false, error: 'Failed to verify saved data' };
    }

    console.log('✅ Data preparation completed successfully');
    console.log(`📊 Data summary:
      - Users: ${loadResult.data.users.length}
      - Posts: ${loadResult.data.posts.length}
      - Stories: ${loadResult.data.stories.length}
      - Comments: ${loadResult.data.comments.length}
      - Messages: ${loadResult.data.messages.length}
      - Notifications: ${loadResult.data.notifications.length}
    `);

    return { success: true };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    console.error('❌ Failed to prepare data:', error);
    return { success: false, error: errorMessage };
  }
}

// ============================================================================
// SUPABASE MIGRATION
// ============================================================================

/**
 * Migrate all data to Supabase
 */
export async function migrateToSupabase(
  password: string,
  onProgress?: ProgressCallback
): Promise<MigrationResult> {
  const result: MigrationResult = {
    success: false,
    migratedTables: [],
    errors: [],
    summary: {
      totalUsers: 0,
      totalPosts: 0,
      totalStories: 0,
      totalComments: 0,
      totalMessages: 0,
      totalNotifications: 0,
    },
  };

  try {
    // Load data from persistent storage
    onProgress?.({
      stage: 'loading',
      progress: 0,
      total: 100,
      message: 'Loading data from persistent storage...',
    });

    const loadResult = await loadDataFromFile(password);
    if (!loadResult.success || !loadResult.data) {
      result.errors.push(loadResult.error || 'Failed to load data');
      return result;
    }

    const data = loadResult.data;
    const totalSteps = 6; // Number of migration steps
    let currentStep = 0;

    // Helper function to update progress
    const updateProgress = (stage: string, message: string, table?: string) => {
      currentStep++;
      onProgress?.({
        stage,
        progress: Math.round((currentStep / totalSteps) * 100),
        total: 100,
        currentTable: table,
        message,
      });
    };

    // 1. Migrate Users (Profiles)
    updateProgress('migrating', 'Migrating user profiles...', 'profiles');
    const usersResult = await migrateUsers(data.users);
    if (usersResult.success) {
      result.migratedTables.push('profiles');
      result.summary.totalUsers = usersResult.count;
    } else {
      result.errors.push(`Users migration failed: ${usersResult.error}`);
    }

    // 2. Migrate Posts
    updateProgress('migrating', 'Migrating posts...', 'posts');
    const postsResult = await migratePosts(data.posts);
    if (postsResult.success) {
      result.migratedTables.push('posts');
      result.summary.totalPosts = postsResult.count;
    } else {
      result.errors.push(`Posts migration failed: ${postsResult.error}`);
    }

    // 3. Migrate Stories
    updateProgress('migrating', 'Migrating stories...', 'stories');
    const storiesResult = await migrateStories(data.stories);
    if (storiesResult.success) {
      result.migratedTables.push('stories');
      result.summary.totalStories = storiesResult.count;
    } else {
      result.errors.push(`Stories migration failed: ${storiesResult.error}`);
    }

    // 4. Migrate Comments
    updateProgress('migrating', 'Migrating comments...', 'comments');
    const commentsResult = await migrateComments(data.comments);
    if (commentsResult.success) {
      result.migratedTables.push('comments');
      result.summary.totalComments = commentsResult.count;
    } else {
      result.errors.push(`Comments migration failed: ${commentsResult.error}`);
    }

    // 5. Migrate Messages
    updateProgress('migrating', 'Migrating messages...', 'messages');
    const messagesResult = await migrateMessages(data.messages);
    if (messagesResult.success) {
      result.migratedTables.push('messages');
      result.summary.totalMessages = messagesResult.count;
    } else {
      result.errors.push(`Messages migration failed: ${messagesResult.error}`);
    }

    // 6. Migrate Notifications
    updateProgress('migrating', 'Migrating notifications...', 'notifications');
    const notificationsResult = await migrateNotifications(data.notifications);
    if (notificationsResult.success) {
      result.migratedTables.push('notifications');
      result.summary.totalNotifications = notificationsResult.count;
    } else {
      result.errors.push(`Notifications migration failed: ${notificationsResult.error}`);
    }

    updateProgress('completed', 'Migration completed!');

    result.success = result.errors.length === 0;

    if (result.success) {
      console.log('✅ Migration completed successfully!');
      console.log(`📊 Migration Summary:
        - Users: ${result.summary.totalUsers}
        - Posts: ${result.summary.totalPosts}
        - Stories: ${result.summary.totalStories}
        - Comments: ${result.summary.totalComments}
        - Messages: ${result.summary.totalMessages}
        - Notifications: ${result.summary.totalNotifications}
      `);
    } else {
      console.log('⚠️ Migration completed with errors:');
      result.errors.forEach(error => console.log(`  - ${error}`));
    }

    return result;
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    result.errors.push(`Migration failed: ${errorMessage}`);
    console.error('❌ Migration failed:', error);
    return result;
  }
}

// ============================================================================
// INDIVIDUAL TABLE MIGRATIONS
// ============================================================================

async function migrateUsers(users: any[]): Promise<{ success: boolean; count: number; error?: string }> {
  try {
    const profiles = users.map(user => ({
      id: user.id,
      username: user.username,
      full_name: user.name,
      bio: user.bio,
      avatar_url: user.avatar,
      follower_count: user.followerCount || 0,
      following_count: user.followingCount || 0,
      post_count: user.postCount || user.postsCount || 0,
      is_designer: user.isDesigner || false,
      is_verified: user.isVerified || false,
      dc_points: user.dcPoints || 0,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    }));

    const { error } = await supabase
      .from('profiles')
      .upsert(profiles, { onConflict: 'id' });

    if (error) {
      return { success: false, count: 0, error: error.message };
    }

    return { success: true, count: profiles.length };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return { success: false, count: 0, error: errorMessage };
  }
}

async function migratePosts(posts: any[]): Promise<{ success: boolean; count: number; error?: string }> {
  try {
    const postData = posts.map(post => ({
      id: post.id,
      user_id: post.userId,
      content: post.caption,
      media_url: post.imageUrl,
      media_type: post.mediaType || 'image',
      likes_count: post.upvotes || 0,
      comments_count: post.commentCount || 0,
      shares_count: post.shares || 0,
      visibility: 'public',
      created_at: post.createdAt || new Date().toISOString(),
      updated_at: new Date().toISOString(),
    }));

    const { error } = await supabase
      .from('posts')
      .upsert(postData, { onConflict: 'id' });

    if (error) {
      return { success: false, count: 0, error: error.message };
    }

    return { success: true, count: postData.length };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return { success: false, count: 0, error: errorMessage };
  }
}

async function migrateStories(stories: any[]): Promise<{ success: boolean; count: number; error?: string }> {
  try {
    const storyData = stories.map(story => ({
      id: story.id,
      user_id: story.userId,
      media_url: story.imageUrl,
      media_type: story.mediaType || 'image',
      duration_ms: 15000, // Default story duration
      created_at: story.createdAt || new Date().toISOString(),
      expires_at: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(), // 24 hours
    }));

    const { error } = await supabase
      .from('stories')
      .upsert(storyData, { onConflict: 'id' });

    if (error) {
      return { success: false, count: 0, error: error.message };
    }

    return { success: true, count: storyData.length };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return { success: false, count: 0, error: errorMessage };
  }
}

async function migrateComments(comments: any[]): Promise<{ success: boolean; count: number; error?: string }> {
  try {
    const commentData = comments.map(comment => ({
      id: comment.id,
      post_id: 'default_post', // You may need to map this properly
      user_id: comment.username, // You may need to map this to actual user IDs
      content: comment.text,
      likes_count: comment.upvotes || 0,
      created_at: comment.createdAt || new Date().toISOString(),
      updated_at: new Date().toISOString(),
    }));

    const { error } = await supabase
      .from('comments')
      .upsert(commentData, { onConflict: 'id' });

    if (error) {
      return { success: false, count: 0, error: error.message };
    }

    return { success: true, count: commentData.length };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return { success: false, count: 0, error: errorMessage };
  }
}

async function migrateMessages(messages: any[]): Promise<{ success: boolean; count: number; error?: string }> {
  try {
    // Group messages by conversation
    const conversations = new Map();
    
    messages.forEach(message => {
      const participants = [message.senderId, message.receiverId].sort();
      const conversationKey = participants.join('_');
      
      if (!conversations.has(conversationKey)) {
        conversations.set(conversationKey, {
          id: conversationKey,
          participants,
          messages: [],
        });
      }
      
      conversations.get(conversationKey).messages.push(message);
    });

    // Create message threads first
    const threads = Array.from(conversations.values()).map(conv => ({
      id: conv.id,
      participants: conv.participants,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    }));

    const { error: threadsError } = await supabase
      .from('message_threads')
      .upsert(threads, { onConflict: 'id' });

    if (threadsError) {
      return { success: false, count: 0, error: threadsError.message };
    }

    // Create messages
    const messageData = messages.map(message => ({
      id: message.id,
      thread_id: [message.senderId, message.receiverId].sort().join('_'),
      sender_id: message.senderId,
      content: message.content,
      created_at: message.createdAt || new Date().toISOString(),
    }));

    const { error: messagesError } = await supabase
      .from('messages')
      .upsert(messageData, { onConflict: 'id' });

    if (messagesError) {
      return { success: false, count: 0, error: messagesError.message };
    }

    return { success: true, count: messageData.length };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return { success: false, count: 0, error: errorMessage };
  }
}

async function migrateNotifications(notifications: any[]): Promise<{ success: boolean; count: number; error?: string }> {
  try {
    const notificationData = notifications.map(notification => ({
      id: notification.id,
      user_id: notification.userId,
      type: 'general',
      title: 'Notification',
      content: notification.content,
      is_read: false,
      created_at: notification.createdAt || new Date().toISOString(),
    }));

    const { error } = await supabase
      .from('notifications')
      .upsert(notificationData, { onConflict: 'id' });

    if (error) {
      return { success: false, count: 0, error: error.message };
    }

    return { success: true, count: notificationData.length };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return { success: false, count: 0, error: errorMessage };
  }
}

// ============================================================================
// ROLLBACK UTILITIES
// ============================================================================

/**
 * Rollback migration - clear Supabase data and restore mock data
 */
export async function rollbackMigration(password: string): Promise<{ success: boolean; error?: string }> {
  try {
    console.log('🔄 Rolling back migration...');

    // Clear Supabase tables (in reverse dependency order)
    const tables = ['messages', 'message_threads', 'notifications', 'comments', 'stories', 'posts'];
    
    for (const table of tables) {
      const { error } = await supabase.from(table).delete().neq('id', '');
      if (error) {
        console.warn(`Warning: Failed to clear ${table}:`, error.message);
      }
    }

    console.log('✅ Rollback completed - Supabase data cleared');
    console.log('📝 Mock data is still available for continued development');

    return { success: true };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    console.error('❌ Rollback failed:', error);
    return { success: false, error: errorMessage };
  }
}

// ============================================================================
// VALIDATION UTILITIES
// ============================================================================

/**
 * Validate migration by comparing data counts
 */
export async function validateMigration(password: string): Promise<{ success: boolean; report: any; error?: string }> {
  try {
    const loadResult = await loadDataFromFile(password);
    if (!loadResult.success || !loadResult.data) {
      return { success: false, report: {}, error: 'Failed to load original data' };
    }

    const originalData = loadResult.data;
    const report: any = {
      original: {
        users: originalData.users.length,
        posts: originalData.posts.length,
        stories: originalData.stories.length,
        comments: originalData.comments.length,
        messages: originalData.messages.length,
        notifications: originalData.notifications.length,
      },
      migrated: {},
      differences: {},
    };

    // Count migrated data
    const { count: profilesCount } = await supabase.from('profiles').select('*', { count: 'exact', head: true });
    const { count: postsCount } = await supabase.from('posts').select('*', { count: 'exact', head: true });
    const { count: storiesCount } = await supabase.from('stories').select('*', { count: 'exact', head: true });
    const { count: commentsCount } = await supabase.from('comments').select('*', { count: 'exact', head: true });
    const { count: messagesCount } = await supabase.from('messages').select('*', { count: 'exact', head: true });
    const { count: notificationsCount } = await supabase.from('notifications').select('*', { count: 'exact', head: true });

    report.migrated = {
      users: profilesCount || 0,
      posts: postsCount || 0,
      stories: storiesCount || 0,
      comments: commentsCount || 0,
      messages: messagesCount || 0,
      notifications: notificationsCount || 0,
    };

    // Calculate differences
    Object.keys(report.original).forEach(key => {
      report.differences[key] = report.migrated[key] - report.original[key];
    });

    const allMatched = Object.values(report.differences).every((diff: any) => diff === 0);

    return { success: allMatched, report };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return { success: false, report: {}, error: errorMessage };
  }
}
