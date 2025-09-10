import { StoryCreator } from '../types/story';

// Simple story data with 10 profiles for web compatibility
export const getSimpleStoryCreators = (): StoryCreator[] => {
  const baseProfiles = [
    {
      id: 'u_fashionista_emma',
      username: 'fashionista_emma',
      displayName: 'Fashionista Emma',
      avatar: 'https://images.pexels.com/photos/774909/pexels-photo-774909.jpeg',
    },
    {
      id: 'u_style_maven',
      username: 'style_maven',
      displayName: 'Style Maven',
      avatar: 'https://images.pexels.com/photos/1239291/pexels-photo-1239291.jpeg',
    },
    {
      id: 'u_trendy_alex',
      username: 'trendy_alex',
      displayName: 'Trendy Alex',
      avatar: 'https://images.pexels.com/photos/1036623/pexels-photo-1036623.jpeg',
    },
    {
      id: 'u_chic_sophia',
      username: 'chic_sophia',
      displayName: 'Chic Sophia',
      avatar: 'https://images.pexels.com/photos/1858175/pexels-photo-1858175.jpeg',
    },
    {
      id: 'u_urban_maya',
      username: 'urban_maya',
      displayName: 'Urban Maya',
      avatar: 'https://images.pexels.com/photos/2379004/pexels-photo-2379004.jpeg',
    },
    {
      id: 'd_couture_elena',
      username: 'couture_elena',
      displayName: 'Couture Elena',
      avatar: 'https://images.pexels.com/photos/2379005/pexels-photo-2379005.jpeg',
    },
    {
      id: 'd_atelier_marco',
      username: 'atelier_marco',
      displayName: 'Atelier Marco',
      avatar: 'https://images.pexels.com/photos/1680172/pexels-photo-1680172.jpeg',
    },
    {
      id: 'u_boho_luna',
      username: 'boho_luna',
      displayName: 'Boho Luna',
      avatar: 'https://images.pexels.com/photos/1559486/pexels-photo-1559486.jpeg',
    },
    {
      id: 'u_minimal_kai',
      username: 'minimal_kai',
      displayName: 'Minimal Kai',
      avatar: 'https://images.pexels.com/photos/1758144/pexels-photo-1758144.jpeg',
    },
    {
      id: 'd_avant_garde_zara',
      username: 'avant_garde_zara',
      displayName: 'Avant Garde Zara',
      avatar: 'https://images.pexels.com/photos/1674752/pexels-photo-1674752.jpeg',
    },
  ];

  const storyImages = [
    'https://images.pexels.com/photos/7679720/pexels-photo-7679720.jpeg',
    'https://images.pexels.com/photos/2466756/pexels-photo-2466756.jpeg',
    'https://images.pexels.com/photos/2850487/pexels-photo-2850487.jpeg',
    'https://images.pexels.com/photos/3755706/pexels-photo-3755706.jpeg',
    'https://images.pexels.com/photos/1926769/pexels-photo-1926769.jpeg',
    'https://images.pexels.com/photos/2983464/pexels-photo-2983464.jpeg',
    'https://images.pexels.com/photos/3394658/pexels-photo-3394658.jpeg',
    'https://images.pexels.com/photos/3965545/pexels-photo-3965545.jpeg',
  ];

  return baseProfiles.map((profile, index) => ({
    ...profile,
    muted: false,
    isVerified: profile.id.startsWith('d_'), // Designers are verified
    isFollowing: Math.random() > 0.3,
    stories: [
      {
        id: `story_${profile.id}_1`,
        type: 'image' as const,
        uri: storyImages[index % storyImages.length],
        durationMs: 5000,
        seen: Math.random() < 0.3, // 30% chance of being seen
        createdAt: new Date(Date.now() - (index + 1) * 60 * 60 * 1000).toISOString(),
      },
      {
        id: `story_${profile.id}_2`,
        type: 'image' as const,
        uri: storyImages[(index + 1) % storyImages.length],
        durationMs: 5000,
        seen: Math.random() < 0.2, // 20% chance of being seen
        createdAt: new Date(Date.now() - (index + 2) * 30 * 60 * 1000).toISOString(),
      },
    ],
  }));
};