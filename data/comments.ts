import { getUserById, users as mockUsersData } from '../constants/mockData';
import { Comment, User } from '../types/comment';

// Get actual users from mock data and map to comment User interface
export const users: User[] = [
  'u_fashionista_emma',
  'u_style_maven', 
  'u_urban_chic',
  'u_trendy_alex',
  'u_boho_belle',
  'u_vintage_vibes',
  'u_street_style_sam',
  'u_elegant_sophia'
].map(userId => {
  const user = getUserById(userId);
  return user ? {
    id: user.id,
    name: user.username,
    avatar: user.avatar,
  } : null;
}).filter(Boolean) as User[];

export const comments: Comment[] = [
  {
    id: 'comment1',
    user: users[0],
    content: 'This collection is absolutely stunning! The sustainable approach really shows in the quality of the fabrics. Can\'t wait to see more! 🌱✨',
    timestamp: '2h ago',
    likes: 24,
    dislikes: 2,
    replies: [
      {
        id: 'reply1',
        user: users[1],
        content: 'The minimalist approach really works here. Less is definitely more! ✨',
        timestamp: '1h ago',
        likes: 8,
        dislikes: 0,
        replies: [],
      },
      {
        id: 'reply2',
        user: users[2],
        content: 'Perfect for date night! This dress hits different under city lights 🌃',
        timestamp: '45m ago',
        likes: 5,
        dislikes: 1,
        replies: [],
      },
    ],
  },
  {
    id: 'comment2',
    user: users[3],
    content: 'Monochrome magic! Black and white will always be my go-to combination 🖤🤍',
    timestamp: '3h ago',
    likes: 15,
    dislikes: 0,
    replies: [
      {
        id: 'reply4',
        user: users[4],
        content: 'Embracing the bohemian spirit with flowing fabrics and earthy tones 🌿',
        timestamp: '2h ago',
        likes: 3,
        dislikes: 0,
        replies: [
          {
            id: 'reply5',
            user: users[5],
            content: 'Thrifted this amazing vintage coat! Sustainable fashion is the future 🌱',
            timestamp: '1h ago',
            likes: 2,
            dislikes: 0,
            replies: [],
          },
        ],
      },
    ],
  },
  {
    id: 'comment3',
    user: users[6],
    content: 'Sneaker game strong! These new drops are absolutely fire 🔥',
    timestamp: '4h ago',
    likes: 18,
    dislikes: 1,
    replies: [
      {
        id: 'reply3',
        user: users[7],
        content: 'Business casual done right. Confidence is the best accessory 💼',
        timestamp: '3h ago',
        likes: 12,
        dislikes: 0,
        replies: [],
      },
    ],
  },
  {
    id: 'comment4',
    user: users[1],
    isGif: true,
    gifUrl: 'https://images.pexels.com/photos/7679720/pexels-photo-7679720.jpeg',
    content: '',
    timestamp: '5h ago',
    likes: 32,
    dislikes: 1,
    replies: [],
  },
];