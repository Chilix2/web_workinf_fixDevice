const fs = require('fs');
const path = require('path');

// Files that need useNativeDriver fixes
const filesToFix = [
  'app/(tabs)/home.tsx',
  'components/ui/UnifiedCommentSection.tsx',
  'app/(onboarding)/completed.tsx',
  'components/ui/SuperVoteButton.tsx',
  'components/stories/StoryFooter.tsx',
  'components/ui/FullscreenPost.tsx',
  'components/ui/MoqBar.tsx',
  'components/ui/TourTooltip.tsx',
  'components/ui/MOQProgressBar.tsx'
];

function fixFile(filePath) {
  try {
    let content = fs.readFileSync(filePath, 'utf8');
    
    // Add Platform import if not present
    if (!content.includes('Platform') && !content.includes('react-native-web')) {
      content = content.replace(
        /from 'react-native';/,
        "from 'react-native';\nimport { Platform } from 'react-native';"
      );
    }
    
    // Replace useNativeDriver: true with Platform.OS !== 'web'
    content = content.replace(
      /useNativeDriver:\s*true/g,
      "useNativeDriver: Platform.OS !== 'web'"
    );
    
    fs.writeFileSync(filePath, content);
    console.log(`✅ Fixed: ${filePath}`);
  } catch (error) {
    console.error(`❌ Error fixing ${filePath}:`, error.message);
  }
}

console.log('🔧 Fixing useNativeDriver warnings...\n');

filesToFix.forEach(file => {
  const fullPath = path.join(process.cwd(), file);
  if (fs.existsSync(fullPath)) {
    fixFile(fullPath);
  } else {
    console.log(`⚠️  File not found: ${file}`);
  }
});

console.log('\n✨ All files processed!');
