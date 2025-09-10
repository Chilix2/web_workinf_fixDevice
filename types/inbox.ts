export type InboxCategory = 'private' | 'aftermarket' | 'notifications';

export interface Thread {
  id: string;
  peerName: string;
  peerAvatar: string;
  lastMessagePreview: string;
  lastActivityAt: string;
  unreadCount: number;
}
