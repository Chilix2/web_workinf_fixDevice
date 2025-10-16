/**
 * Notification Service - Handles social media style notifications
 * Similar to Instagram, TikTok, Twitter notification systems
 */

export interface NotificationData {
  id: string;
  type: 'like' | 'share' | 'comment' | 'follow' | 'mention';
  fromUserId: string;
  toUserId: string;
  postId?: string;
  createdAt: string;
  isRead: boolean;
  content: string;
  postThumbnail?: string;
}

export class NotificationService {
  /**
   * Send a reaction notification (like/heart)
   * Similar to Instagram's like notifications
   */
  static async sendReactionNotification(
    fromUserId: string,
    toUserId: string,
    postId: string,
    postThumbnail?: string
  ): Promise<void> {
    try {
      if (fromUserId === toUserId) {
        return; // Don't notify self
      }

      const notification: NotificationData = {
        id: `like_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        type: 'like',
        fromUserId,
        toUserId,
        postId,
        createdAt: new Date().toISOString(),
        isRead: false,
        content: 'liked your post',
        postThumbnail,
      };

      console.log('📨 Sending like notification:', notification);
      
      // TODO: In production, send to backend API
      // await api.notifications.create(notification);
      
      // For now, add to mock notifications array
      const { notifications } = require('../constants/mockData');
      notifications.unshift({
        id: notification.id,
        userId: toUserId,
        relatedUserIds: [fromUserId],
        content: notification.content,
        createdAt: notification.createdAt,
      });
      
    } catch (error) {
      console.error('Error sending reaction notification:', error);
    }
  }

  /**
   * Send a share notification
   * Similar to Instagram's share to story notifications
   */
  static async sendShareNotification(
    fromUserId: string,
    toUserId: string,
    postId: string,
    postThumbnail?: string
  ): Promise<void> {
    try {
      if (fromUserId === toUserId) {
        return; // Don't notify self
      }

      const notification: NotificationData = {
        id: `share_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        type: 'share',
        fromUserId,
        toUserId,
        postId,
        createdAt: new Date().toISOString(),
        isRead: false,
        content: 'shared your post',
        postThumbnail,
      };

      console.log('📨 Sending share notification:', notification);
      
      // TODO: In production, send to backend API
      // await api.notifications.create(notification);
      
      // For now, add to mock notifications array
      const { notifications } = require('../constants/mockData');
      notifications.unshift({
        id: notification.id,
        userId: toUserId,
        relatedUserIds: [fromUserId],
        content: notification.content,
        createdAt: notification.createdAt,
      });
      
    } catch (error) {
      console.error('Error sending share notification:', error);
    }
  }

  /**
   * Update creator's impressions counter
   * Similar to Instagram Insights, TikTok Analytics
   */
  static async updateCreatorImpressions(creatorId: string): Promise<void> {
    try {
      if (!creatorId) return;
      
      console.log('📊 Updating impressions for creator:', creatorId);
      
      // TODO: In production, update backend
      // await api.users.incrementImpressions(creatorId);
      
      // For now, update local mock data
      const { users } = require('../constants/mockData');
      const creator = users.find((u: any) => u.id === creatorId);
      if (creator) {
        creator.impressions = (creator.impressions || 0) + 1;
        console.log('📈 Creator impressions updated:', creator.impressions);
      }
      
    } catch (error) {
      console.error('Error updating creator impressions:', error);
    }
  }

  /**
   * Send comment notification
   * Similar to Instagram's comment notifications
   */
  static async sendCommentNotification(
    fromUserId: string,
    toUserId: string,
    postId: string,
    commentText: string,
    postThumbnail?: string
  ): Promise<void> {
    try {
      if (fromUserId === toUserId) {
        return; // Don't notify self
      }

      const notification: NotificationData = {
        id: `comment_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        type: 'comment',
        fromUserId,
        toUserId,
        postId,
        createdAt: new Date().toISOString(),
        isRead: false,
        content: `commented: "${commentText.substring(0, 50)}${commentText.length > 50 ? '...' : ''}"`,
        postThumbnail,
      };

      console.log('📨 Sending comment notification:', notification);
      
      // TODO: In production, send to backend API
      // await api.notifications.create(notification);
      
    } catch (error) {
      console.error('Error sending comment notification:', error);
    }
  }

  /**
   * Send follow notification
   * Similar to Instagram's follow notifications
   */
  static async sendFollowNotification(
    fromUserId: string,
    toUserId: string
  ): Promise<void> {
    try {
      if (fromUserId === toUserId) {
        return; // Don't follow self
      }

      const notification: NotificationData = {
        id: `follow_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        type: 'follow',
        fromUserId,
        toUserId,
        createdAt: new Date().toISOString(),
        isRead: false,
        content: 'started following you',
      };

      console.log('📨 Sending follow notification:', notification);
      
      // TODO: In production, send to backend API
      // await api.notifications.create(notification);
      
    } catch (error) {
      console.error('Error sending follow notification:', error);
    }
  }
}
