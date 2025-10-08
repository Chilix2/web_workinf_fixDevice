import { UserSearchItem } from '../components/search/UserSearchResult';

// Mock users data for search
const mockUsers: UserSearchItem[] = [
  // Fashion Users
  {
    id: 'u_fashionista_emma',
    username: 'fashionista_emma',
    name: 'Emma Thompson',
    avatar: 'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=150&h=150&fit=crop&crop=face',
    isDesigner: false,
    isVerified: false,
    followerCount: 12500,
    isFollowing: false,
    bio: 'Fashion enthusiast • Style blogger • NYC 🗽',
  },
  {
    id: 'u_style_maven_alex',
    username: 'style_maven_alex',
    name: 'Alex Rodriguez',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face',
    isDesigner: false,
    isVerified: true,
    followerCount: 45000,
    isFollowing: true,
    bio: 'Sustainable fashion advocate • Vintage lover',
  },
  {
    id: 'u_trendy_sophia',
    username: 'trendy_sophia',
    name: 'Sophia Chen',
    avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&h=150&fit=crop&crop=face',
    isDesigner: false,
    isVerified: false,
    followerCount: 8900,
    isFollowing: false,
    bio: 'Street style • K-fashion • Seoul 🇰🇷',
  },
  {
    id: 'u_urban_maya',
    username: 'urban_maya',
    name: 'Maya Johnson',
    avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&h=150&fit=crop&crop=face',
    isDesigner: false,
    isVerified: false,
    followerCount: 15600,
    isFollowing: false,
    bio: 'Urban fashion • Streetwear collector • LA',
  },
  {
    id: 'u_boho_luna',
    username: 'boho_luna',
    name: 'Luna Martinez',
    avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150&h=150&fit=crop&crop=face',
    isDesigner: false,
    isVerified: false,
    followerCount: 22000,
    isFollowing: true,
    bio: 'Bohemian style • Handmade jewelry • Free spirit ✨',
  },
];

// Mock designers data for search
const mockDesigners: UserSearchItem[] = [
  // Fashion Designers - Using correct IDs that match mockData.ts
  {
    id: 'd_couture_elena',
    username: 'couture_elena',
    name: 'Elena Rossi',
    avatar: 'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=150&h=150&fit=crop&crop=face',
    isDesigner: true,
    isVerified: true,
    followerCount: 125000,
    isFollowing: false,
    bio: 'Haute Couture Designer • Milan Fashion Week • Est. 2015',
  },
  {
    id: 'd_atelier_marco',
    username: 'atelier_marco',
    name: 'Marco Valentino',
    avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=face',
    isDesigner: true,
    isVerified: true,
    followerCount: 89000,
    isFollowing: true,
    bio: 'Sustainable Fashion • Ethical Production • Rome',
  },
  {
    id: 'd_avant_garde_zara',
    username: 'avant_garde_zara',
    name: 'Zara Kim',
    avatar: 'https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e?w=150&h=150&fit=crop&crop=face',
    isDesigner: true,
    isVerified: true,
    followerCount: 67000,
    isFollowing: false,
    bio: 'Avant-garde Fashion • Experimental Design • Tokyo',
  },
  {
    id: 'd_minimalist_yuki',
    username: 'minimalist_yuki',
    name: 'Yuki Tanaka',
    avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&h=150&fit=crop&crop=face',
    isDesigner: true,
    isVerified: true,
    followerCount: 156000,
    isFollowing: false,
    bio: 'Minimalist Design • Clean Lines • Scandinavian Influence',
  },
  {
    id: 'd_luxe_alessandro',
    username: 'luxe_alessandro',
    name: 'Alessandro Bianchi',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&h=150&fit=crop&crop=face',
    isDesigner: true,
    isVerified: true,
    followerCount: 234000,
    isFollowing: true,
    bio: 'Luxury Fashion House • Italian Craftsmanship • Since 1987',
  },
  {
    id: 'd_sustainable_iris',
    username: 'sustainable_iris',
    name: 'Iris Green',
    avatar: 'https://images.unsplash.com/photo-1598300042247-d088f8ab3a91?w=150&h=150&fit=crop&crop=face',
    isDesigner: true,
    isVerified: false,
    followerCount: 43000,
    isFollowing: false,
    bio: 'Eco-Fashion • Organic Materials • Climate Conscious',
  },
  {
    id: 'd_street_phoenix',
    username: 'street_phoenix',
    name: 'Phoenix Williams',
    avatar: 'https://images.unsplash.com/photo-1552374196-1ab2a1c593e8?w=150&h=150&fit=crop&crop=face',
    isDesigner: true,
    isVerified: true,
    followerCount: 78000,
    isFollowing: false,
    bio: 'Streetwear Designer • Urban Culture • Brooklyn Based',
  },
];

// Search functions
export const searchUsers = (query: string): UserSearchItem[] => {
  if (!query.trim()) return [];
  
  const searchTerm = query.toLowerCase();
  return mockUsers.filter(user => 
    user.username.toLowerCase().includes(searchTerm) ||
    user.name.toLowerCase().includes(searchTerm) ||
    user.bio?.toLowerCase().includes(searchTerm)
  );
};

export const searchDesigners = (query: string): UserSearchItem[] => {
  if (!query.trim()) return [];
  
  const searchTerm = query.toLowerCase();
  return mockDesigners.filter(designer => 
    designer.username.toLowerCase().includes(searchTerm) ||
    designer.name.toLowerCase().includes(searchTerm) ||
    designer.bio?.toLowerCase().includes(searchTerm)
  );
};

export const searchAllUsers = (query: string): UserSearchItem[] => {
  if (!query.trim()) return [];
  
  const users = searchUsers(query);
  const designers = searchDesigners(query);
  
  // Combine and sort by follower count (designers first, then by followers)
  return [...designers, ...users].sort((a, b) => {
    if (a.isDesigner && !b.isDesigner) return -1;
    if (!a.isDesigner && b.isDesigner) return 1;
    return b.followerCount - a.followerCount;
  });
};

// Get trending users/designers
export const getTrendingUsers = (): UserSearchItem[] => {
  return [...mockUsers, ...mockDesigners]
    .sort((a, b) => b.followerCount - a.followerCount)
    .slice(0, 10);
};

// Mock posts for designers
const designerPosts: Record<string, any[]> = {
  'd_couture_elena': [ // Elena Rossi - Couture Designer
    {
      id: 'elena_post_1',
      title: 'Haute Couture Evening Gown',
      imageUrl: 'https://images.unsplash.com/photo-1566479179817-c0f6e7b8b0e0?w=400&h=600&fit=crop',
      likes: 2500,
      upvotes: 450,
      designer: 'Elena Rossi',
      designerId: 'd_couture_elena',
      category: 'evening wear',
      price: '$3,200',
      isDesignerPost: true
    },
    {
      id: 'elena_post_2',
      title: 'Milan Fashion Week Collection',
      imageUrl: 'https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?w=400&h=600&fit=crop',
      likes: 1800,
      upvotes: 320,
      designer: 'Elena Rossi',
      designerId: 'd_couture_elena',
      category: 'designer collection',
      price: '$2,800',
      isDesignerPost: true
    }
  ],
  'designer_2': [ // Marco Valentino - Sustainable Fashion
    {
      id: 'marco_post_1',
      title: 'Sustainable Organic Cotton Dress',
      imageUrl: 'https://images.unsplash.com/photo-1544957992-20349e4a0b5a?w=400&h=600&fit=crop',
      likes: 1200,
      upvotes: 280,
      designer: 'Marco Valentino',
      designerId: 'designer_2',
      category: 'sustainable fashion',
      price: '$180',
      isDesignerPost: true
    },
    {
      id: 'marco_post_2',
      title: 'Eco-Friendly Business Wear',
      imageUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=400&h=600&fit=crop',
      likes: 950,
      upvotes: 210,
      designer: 'Marco Valentino',
      designerId: 'designer_2',
      category: 'office wear',
      price: '$220',
      isDesignerPost: true
    }
  ],
  'designer_3': [ // Zara Kim - Avant-garde
    {
      id: 'zara_post_1',
      title: 'Avant-garde Street Fashion',
      imageUrl: 'https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?w=400&h=600&fit=crop',
      likes: 1600,
      upvotes: 340,
      designer: 'Zara Kim',
      designerId: 'designer_3',
      category: 'streetwear',
      price: '$320',
      isDesignerPost: true
    }
  ],
  'designer_4': [ // Yuki Tanaka - Minimalist
    {
      id: 'yuki_post_1',
      title: 'Minimalist Capsule Collection',
      imageUrl: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=400&h=600&fit=crop',
      likes: 2100,
      upvotes: 380,
      designer: 'Yuki Tanaka',
      designerId: 'designer_4',
      category: 'minimalist fashion',
      price: '$280',
      isDesignerPost: true
    }
  ],
  'designer_5': [ // Alessandro Bianchi - Luxury
    {
      id: 'alessandro_post_1',
      title: 'Italian Luxury Tailoring',
      imageUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=600&fit=crop',
      likes: 3200,
      upvotes: 520,
      designer: 'Alessandro Bianchi',
      designerId: 'designer_5',
      category: 'luxury fashion',
      price: '$4,500',
      isDesignerPost: true
    }
  ]
};

// Get posts by designer
export const getDesignerPosts = (designerId: string) => {
  return designerPosts[designerId] || [];
};

// Get posts by designer username
export const getPostsByDesignerUsername = (username: string) => {
  const designer = mockDesigners.find(d => d.username === username);
  if (designer) {
    return getDesignerPosts(designer.id);
  }
  return [];
};

// Export all designers
export const getAllDesigners = () => {
  return mockDesigners;
};

// Export all users
export const getAllUsers = () => {
  return mockUsers;
};

// Export combined users and designers
export const getAllUserSearchItems = (): UserSearchItem[] => {
  return [...mockUsers, ...mockDesigners];
};

// Search posts by designer name or username
export const searchDesignerPosts = (query: string) => {
  const searchTerm = query.toLowerCase().replace('@', '');
  
  // Find matching designer
  const designer = mockDesigners.find(d => 
    d.username.toLowerCase().includes(searchTerm) ||
    d.name.toLowerCase().includes(searchTerm)
  );
  
  if (designer) {
    return getDesignerPosts(designer.id);
  }
  
  return [];
};

export { mockUsers, mockDesigners, designerPosts };
