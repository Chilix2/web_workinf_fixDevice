import { Thread } from '../types/inbox';

export const mockThreads: Thread[] = [
  {
    id: 'thread1',
    peerName: 'alex.fashion',
    peerAvatar: 'https://images.pexels.com/photos/1681010/pexels-photo-1681010.jpeg',
    lastMessagePreview: 'This collection is absolutely stunning!',
    lastActivityAt: new Date(Date.now() - 1000 * 60 * 15).toISOString(),
    unreadCount: 2,
  },
  {
    id: 'thread2',
    peerName: 'maya.designs',
    peerAvatar: 'https://images.pexels.com/photos/1821095/pexels-photo-1821095.jpeg',
    lastMessagePreview: 'Love the color palette!',
    lastActivityAt: new Date(Date.now() - 1000 * 60 * 45).toISOString(),
    unreadCount: 0,
  },
  {
    id: 'thread3',
    peerName: 'emma_styles',
    peerAvatar: 'https://images.pexels.com/photos/1542085/pexels-photo-1542085.jpeg',
    lastMessagePreview: 'Where can I get this?!',
    lastActivityAt: new Date(Date.now() - 1000 * 60 * 90).toISOString(),
    unreadCount: 1,
  },
  {
    id: 'thread4',
    peerName: 'sarah_designs',
    peerAvatar: 'https://images.pexels.com/photos/1036623/pexels-photo-1036623.jpeg',
    lastMessagePreview: 'Hey! Love your style!',
    lastActivityAt: new Date(Date.now() - 1000 * 60 * 120).toISOString(),
    unreadCount: 0,
  },
];

export const mockMessages = [
  {
    id: 'msg1',
    threadId: 'thread1',
    senderId: 'alex.fashion',
    content: 'This collection is absolutely stunning! The sustainable approach really shows in the quality of the fabrics.',
    createdAt: new Date(Date.now() - 1000 * 60 * 15).toISOString(),
    isRead: false,
  },
  {
    id: 'msg2',
    threadId: 'thread1',
    senderId: 'user1',
    content: 'Thank you! I\'m really proud of how it turned out.',
    createdAt: new Date(Date.now() - 1000 * 60 * 10).toISOString(),
    isRead: true,
  },
  {
    id: 'msg3',
    threadId: 'thread2',
    senderId: 'maya.designs',
    content: 'Love the color palette! The way you\'ve balanced earth tones with those vibrant accents is pure genius',
    createdAt: new Date(Date.now() - 1000 * 60 * 45).toISOString(),
    isRead: true,
  },
];

