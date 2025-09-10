import { StoryCreator } from '../types/story';

export const validateStoryData = (creators: StoryCreator[]): { 
  valid: boolean; 
  issues: string[]; 
  stats: { 
    totalCreators: number; 
    totalStories: number; 
    imageStories: number; 
    videoStories: number; 
    creatorsWithStories: number; 
  } 
} => {
  const issues: string[] = [];
  let totalStories = 0;
  let imageStories = 0;
  let videoStories = 0;
  let creatorsWithStories = 0;

  creators.forEach((creator, creatorIndex) => {
    // Check creator has required fields
    if (!creator.id) {
      issues.push(`Creator ${creatorIndex}: Missing ID`);
    }
    if (!creator.username) {
      issues.push(`Creator ${creatorIndex}: Missing username`);
    }
    if (!creator.avatar) {
      issues.push(`Creator ${creatorIndex}: Missing avatar`);
    }

    // Check stories
    if (!creator.stories || creator.stories.length === 0) {
      issues.push(`Creator ${creator.username}: No stories`);
    } else {
      creatorsWithStories++;
      creator.stories.forEach((story, storyIndex) => {
        totalStories++;
        
        // Check story has required fields
        if (!story.id) {
          issues.push(`Creator ${creator.username}, Story ${storyIndex}: Missing ID`);
        }
        if (!story.type) {
          issues.push(`Creator ${creator.username}, Story ${storyIndex}: Missing type`);
        }
        if (!story.uri) {
          issues.push(`Creator ${creator.username}, Story ${storyIndex}: Missing URI`);
        }

        // Check story type is valid
        if (story.type !== 'image' && story.type !== 'video') {
          issues.push(`Creator ${creator.username}, Story ${storyIndex}: Invalid type "${story.type}"`);
        }

        // Count story types
        if (story.type === 'image') {
          imageStories++;
        } else if (story.type === 'video') {
          videoStories++;
        }

        // Check video URIs are actually video files
        if (story.type === 'video' && story.uri) {
          const isVideoUrl = story.uri.includes('.mp4') || 
                            story.uri.includes('.mov') || 
                            story.uri.includes('.avi') ||
                            story.uri.includes('video') ||
                            story.uri.includes('gtv-videos-bucket');
          
          if (!isVideoUrl) {
            issues.push(`Creator ${creator.username}, Story ${storyIndex}: Video story has image URL`);
          }
        }

        // Check image URIs are actually image files
        if (story.type === 'image' && story.uri) {
          const isImageUrl = story.uri.includes('.jpg') || 
                            story.uri.includes('.jpeg') || 
                            story.uri.includes('.png') ||
                            story.uri.includes('images.pexels.com');
          
          if (!isImageUrl) {
            issues.push(`Creator ${creator.username}, Story ${storyIndex}: Image story has non-image URL`);
          }
        }

        // Check duration
        if (!story.durationMs) {
          issues.push(`Creator ${creator.username}, Story ${storyIndex}: Missing duration`);
        } else {
          const expectedDuration = story.type === 'video' ? 15000 : 5000;
          if (story.durationMs !== expectedDuration) {
            issues.push(`Creator ${creator.username}, Story ${storyIndex}: Wrong duration (${story.durationMs}ms, expected ${expectedDuration}ms)`);
          }
        }
      });
    }
  });

  return {
    valid: issues.length === 0,
    issues,
    stats: {
      totalCreators: creators.length,
      totalStories,
      imageStories,
      videoStories,
      creatorsWithStories,
    }
  };
};

export const logStoryValidation = (creators: StoryCreator[]) => {
  const validation = validateStoryData(creators);
  
  console.log('📊 Story Data Validation Results:');
  console.log(`✅ Total Creators: ${validation.stats.totalCreators}`);
  console.log(`✅ Creators with Stories: ${validation.stats.creatorsWithStories}`);
  console.log(`✅ Total Stories: ${validation.stats.totalStories}`);
  console.log(`📸 Image Stories: ${validation.stats.imageStories}`);
  console.log(`🎥 Video Stories: ${validation.stats.videoStories}`);
  
  if (validation.valid) {
    console.log('✅ All story data is valid!');
  } else {
    console.warn('⚠️ Story data issues found:');
    validation.issues.forEach(issue => console.warn(`  - ${issue}`));
  }
  
  return validation;
};


