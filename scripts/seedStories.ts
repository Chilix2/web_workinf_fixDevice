import { supabase } from '../lib/supabase';

// Sample story data that matches real fashion/design content
const sampleStories = [
  {
    media_url: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=400&h=600&fit=crop',
    media_type: 'image' as const,
    duration_ms: 5000,
    visibility: 'followers' as const,
    stickers: [],
    outfit_tags: ['streetwear', 'casual', 'trendy'],
    product_links: [],
  },
  {
    media_url: 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=400&h=600&fit=crop',
    media_type: 'image' as const,
    duration_ms: 5000,
    visibility: 'public' as const,
    stickers: [],
    outfit_tags: ['formal', 'elegant', 'business'],
    product_links: [],
  },
  {
    media_url: 'https://images.unsplash.com/photo-1509631179647-0177331693ae?w=400&h=600&fit=crop',
    media_type: 'image' as const,
    duration_ms: 5000,
    visibility: 'close_friends' as const,
    stickers: [],
    outfit_tags: ['bohemian', 'artistic', 'unique'],
    product_links: [],
  },
];

const designerStories = [
  {
    media_url: 'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?w=400&h=600&fit=crop',
    media_type: 'image' as const,
    duration_ms: 7000,
    visibility: 'public' as const,
    stickers: [],
    outfit_tags: ['designer', 'luxury', 'haute-couture'],
    product_links: [
      { name: 'Designer Dress', price: '$299', url: 'https://example.com/dress' }
    ],
  },
  {
    media_url: 'https://images.unsplash.com/photo-1445205170230-053b83016050?w=400&h=600&fit=crop',
    media_type: 'image' as const,
    duration_ms: 6000,
    visibility: 'followers' as const,
    stickers: [],
    outfit_tags: ['minimalist', 'modern', 'clean'],
    product_links: [],
  },
];

// Sample users to create stories for
const sampleUsers = [
  {
    username: 'fashionista_emma',
    full_name: 'Emma Rodriguez',
    avatar_url: 'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=150&h=150&fit=crop&crop=face',
    is_designer: false,
  },
  {
    username: 'style_maven_alex',
    full_name: 'Alex Chen',
    avatar_url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face',
    is_designer: false,
  },
  {
    username: 'designer_sophia',
    full_name: 'Sophia Williams',
    avatar_url: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&h=150&fit=crop&crop=face',
    is_designer: true,
  },
  {
    username: 'brand_luxe',
    full_name: 'Luxe Fashion House',
    avatar_url: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=face',
    is_designer: true,
  },
  {
    username: 'trendy_maya',
    full_name: 'Maya Patel',
    avatar_url: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&h=150&fit=crop&crop=face',
    is_designer: false,
  },
];

export async function seedStories() {
  try {
    console.log('🌱 Starting to seed stories...');

    // First, let's check if we have any existing users in profiles table
    const { data: existingProfiles, error: profilesError } = await supabase
      .from('profiles')
      .select('id, username, name, avatar_url')
      .limit(10);

    if (profilesError) {
      console.error('Error fetching profiles:', profilesError);
      throw profilesError;
    }

    console.log(`📊 Found ${existingProfiles?.length || 0} existing profiles`);

    let userProfiles = existingProfiles || [];

    // If we don't have enough users, create some sample profiles
    if (userProfiles.length < 3) {
      console.log('👥 Creating sample user profiles...');
      
      for (const user of sampleUsers) {
        // Check if user already exists
        const { data: existingUser } = await supabase
          .from('profiles')
          .select('id')
          .eq('username', user.username)
          .single();

        if (!existingUser) {
          const { data: newProfile, error: insertError } = await supabase
            .from('profiles')
            .insert([{
              username: user.username,
              name: user.full_name,
              avatar_url: user.avatar_url,
              bio: user.is_designer ? 'Fashion Designer & Creative Director' : 'Fashion Enthusiast',
            }])
            .select()
            .single();

          if (insertError) {
            console.error(`Error creating profile for ${user.username}:`, insertError);
          } else {
            console.log(`✅ Created profile: ${user.username}`);
            userProfiles.push(newProfile);
          }
        } else {
          userProfiles.push(existingUser);
        }
      }
    }

    if (userProfiles.length === 0) {
      throw new Error('No user profiles available to create stories for');
    }

    console.log(`👥 Using ${userProfiles.length} user profiles for stories`);

    // Create stories for different users
    let storiesCreated = 0;

    for (let i = 0; i < userProfiles.length && i < 5; i++) {
      const user = userProfiles[i];
      const isDesigner = user.username?.includes('designer') || user.username?.includes('brand');
      const storiesToCreate = isDesigner ? designerStories : sampleStories;
      
      // Create 1-3 stories per user
      const numStories = Math.floor(Math.random() * 3) + 1;
      
      for (let j = 0; j < numStories && j < storiesToCreate.length; j++) {
        const storyData = storiesToCreate[j];
        
        const { data: story, error: storyError } = await supabase
          .from('stories')
          .insert([{
            user_id: user.id,
            media_url: storyData.media_url,
            media_type: storyData.media_type,
            duration_ms: storyData.duration_ms,
            visibility: storyData.visibility,
            is_close_friends: storyData.visibility === 'close_friends',
            stickers: storyData.stickers,
            outfit_tags: storyData.outfit_tags,
            product_links: storyData.product_links,
            // Story will expire in 24 hours (default)
            expires_at: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
          }])
          .select()
          .single();

        if (storyError) {
          console.error(`Error creating story for ${user.username}:`, storyError);
        } else {
          console.log(`✅ Created story ${j + 1} for ${user.username}`);
          storiesCreated++;
        }
      }
    }

    // Create some story settings for users
    console.log('⚙️ Creating story settings...');
    for (const user of userProfiles.slice(0, 3)) {
      const { error: settingsError } = await supabase
        .from('story_settings')
        .upsert([{
          user_id: user.id,
          allow_replies: 'everyone',
          allow_sharing: true,
          save_to_gallery: false,
          hide_view_count: false,
        }], { onConflict: 'user_id' });

      if (settingsError) {
        console.error(`Error creating settings for ${user.username}:`, settingsError);
      }
    }

    // Add some close friends relationships
    if (userProfiles.length >= 3) {
      console.log('👫 Creating close friends relationships...');
      const { error: closeFriendsError } = await supabase
        .from('story_close_friends')
        .upsert([
          { user_id: userProfiles[0].id, friend_id: userProfiles[1].id },
          { user_id: userProfiles[1].id, friend_id: userProfiles[2].id },
        ], { onConflict: 'user_id,friend_id' });

      if (closeFriendsError) {
        console.error('Error creating close friends:', closeFriendsError);
      }
    }

    console.log(`🎉 Successfully seeded ${storiesCreated} stories!`);
    console.log('📱 Stories will be visible in the story bar now');
    
    return {
      success: true,
      storiesCreated,
      usersWithStories: userProfiles.length,
    };

  } catch (error) {
    console.error('❌ Error seeding stories:', error);
    throw error;
  }
}

// Function to clean up test stories (optional)
export async function cleanupTestStories() {
  try {
    console.log('🧹 Cleaning up test stories...');
    
    // Delete stories created in the last hour (test stories)
    const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000).toISOString();
    
    const { error } = await supabase
      .from('stories')
      .delete()
      .gte('created_at', oneHourAgo);

    if (error) {
      console.error('Error cleaning up stories:', error);
      throw error;
    }

    console.log('✅ Test stories cleaned up');
  } catch (error) {
    console.error('❌ Error cleaning up stories:', error);
    throw error;
  }
}

// Run seeding if this file is executed directly
if (require.main === module) {
  seedStories()
    .then((result) => {
      console.log('Seeding completed:', result);
      process.exit(0);
    })
    .catch((error) => {
      console.error('Seeding failed:', error);
      process.exit(1);
    });
}
