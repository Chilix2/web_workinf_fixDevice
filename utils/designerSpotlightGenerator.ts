import { 
  SpotlightFeedItem, 
  SpotlightItemType, 
  SPOTLIGHT_CADENCE, 
  SPOTLIGHT_CONTENT,
  SPOTLIGHT_DESIGNERS 
} from '../constants/designerSpotlightTypes';

export class DesignerSpotlightGenerator {
  private itemCount = 0;
  private designerBlockCount = 0;
  private lastInspoBoard = 0;
  private usedIds = new Set<string>();
  private currentDesignerIndex = 0;
  
  // Seed for consistent ID generation
  private seed = 12345; // Fixed seed for consistent results
  
  // Simple seeded random number generator for consistent IDs
  private seededRandom(): number {
    this.seed = (this.seed * 9301 + 49297) % 233280;
    return this.seed / 233280;
  }
  
  // Generate consistent hash from string
  private hashString(str: string): string {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash; // Convert to 32bit integer
    }
    return Math.abs(hash).toString(36);
  }

  generateSpotlightFeed(itemCount: number = 20): SpotlightFeedItem[] {
    const feed: SpotlightFeedItem[] = [];
    this.reset();

    // Limit to position 24 - delete all postcards after 24
    const maxPosition = 24;
    const actualItemCount = Math.min(itemCount, maxPosition);

    while (feed.length < actualItemCount) {
      this.itemCount++; // Increment before getting next item
      
      // Stop generating after position 24
      if (this.itemCount > maxPosition) {
        break;
      }
      
      const nextItem = this.getNextItem();
      if (nextItem) {
        feed.push(nextItem);
      }
    }

    return feed;
  }

  private getNextItem(): SpotlightFeedItem | null {
    // New Grid Layout - itemCount is already the current position
    const position = this.itemCount;
    
    // Collection highlights at positions 4 and 18 (but position 4 now changed to regular post for 183 width)
    if (SPOTLIGHT_CADENCE.COLLECTION_POSITIONS.includes(position) && position !== 4) {
      return this.createHighlightItem('Collection_1Big3Mini');
    }
    
    // Designer intro highlights at position 6
    if (SPOTLIGHT_CADENCE.DESIGNER_INTRO_POSITIONS.includes(position)) {
      return this.createHighlightItem('VideoPost1x1');
    }
    
    // Designer2Highlight at position 9 - REMOVED PERMANENTLY
    // if (position === 9) {
    //   return this.createHighlightItem('Designer2Highlight');
    // }
    
    // Rivals at position 10 (below postcard 9)
    if (position === SPOTLIGHT_CADENCE.RIVALS_POSITION) {
      return this.createHighlightItem('Rivals');
    }
    
    // ThemeStrip at position 12
    if (position === SPOTLIGHT_CADENCE.THEME_STRIP_POSITION) {
      return this.createHighlightItem('ThemeStrip_4Vertical');
    }
    
    // SimilarSearches 2 at position 25 - REMOVED (deleted after 24)

    // Normal posts for all other positions
    return this.createNormalPost();
  }

  private shouldInsertInspoBoard(): boolean {
    const timeSinceLastInspo = this.itemCount - this.lastInspoBoard;
    return timeSinceLastInspo >= SPOTLIGHT_CADENCE.INSPO_BOARD_FREQUENCY;
  }

  private shouldInsertThemeStrip(): boolean {
    // Insert ThemeStrip right after InspoBoard
    return SPOTLIGHT_CADENCE.THEME_STRIP_AFTER_INSPO && 
           this.itemCount === this.lastInspoBoard + 1;
  }

  private shouldInsertCollection(): boolean {
    // Insert collection showcase periodically
    return this.itemCount > 0 && 
           this.itemCount % SPOTLIGHT_CADENCE.COLLECTION_SHOWCASE_FREQUENCY === 0;
  }

  private shouldInsertSponsoredBanner(): boolean {
    return this.designerBlockCount >= SPOTLIGHT_CADENCE.SPONSORED_AFTER_DESIGNER_BLOCKS;
  }

  private createHighlightItem(type: SpotlightItemType): SpotlightFeedItem | null {
    const content = SPOTLIGHT_CONTENT[type];
    if (!content || content.length === 0) return null;

    // Use seeded random for consistent content selection
    const randomIndex = Math.floor(this.seededRandom() * content.length);
    const sample = content[randomIndex];
    const designer = this.getCurrentDesigner();

    // Generate consistent ID based on position, type, and content
    const contentHash = this.hashString(sample.title + sample.imageUrl);
    const id = `${type}_pos${this.itemCount}_${contentHash}`;

    // Track designer blocks for sponsored content
    if (['VideoPost1x1', 'InspoBoard_3Collage', 'ThemeStrip_4Vertical', 'Collection_1Big3Mini'].includes(type)) {
      this.designerBlockCount++;
    }

    return {
      id,
      type,
      ...sample,
      designer: designer.name,
      designerAvatar: designer.avatar,
      isLiked: this.seededRandom() > 0.7, // Consistent like status
      isHighlight: true,
    };
  }

  private createNormalPost(): SpotlightFeedItem | null {
    // New Grid Layout - itemCount is already the current position
    const position = this.itemCount;
    
    // Define specific post types for each position based on grid layout
    const positionTypes: Record<number, SpotlightItemType> = {
      1: 'ImagePost4x5',    // 183 × 228 (4:5 ratio)
      2: 'ImagePost183x171',    // 183 × 171 (square-ish)
      3: 'ImagePost183x213',    // 183 × 213 (3:4 ratio)
      4: 'ImagePost183x228',    // 183 × 228 (changed from Collection highlight)
      5: 'ImagePost183x228',    // 183 × 228
      7: 'ImagePost3x4',    // 183 × 213.75
      8: 'ImagePost4x5',    // 183 × 228
      10: 'ImagePost4x5',   // 183 × 228 (4:5 ratio)
      11: 'ImagePost183x228', // 183 × 228 (exact dimensions) - NEW POSTCARD
      // Position 12 is ThemeStrip highlight
      13: 'ImagePost3x4',   // 183 × 213.75 (3:4 ratio)
      // Positions 16-23: Random Pinterest sizes
      16: 'ImagePost183x171', // 183 × 171 (square-ish)
      17: 'ImagePost183x228', // 183 × 228 (4:5 ratio)
      // Position 18 is Collection highlight (duplicate of position 4)
      19: 'ImagePost183x171', // 183 × 171 (square-ish)
      20: 'ImagePost4x5',     // 183 × 228 (4:5 ratio)
      21: 'ImagePost183x213', // 183 × 213 (3:4 ratio)
      22: 'ImagePost183x171', // 183 × 171 (square-ish)
      23: 'ImagePost183x228', // 183 × 228 (4:5 ratio)
      24: 'ImagePost4x5',     // 183 × 228 (4:5 ratio) - moved from rivals position
    };
    
    // Get the specific type for this position, or default to 4x5
    const postType = positionTypes[position] || 'ImagePost4x5';
    
    // Weight distribution: more images, fewer videos
    const weightedTypes = [postType];

    const randomType = weightedTypes[Math.floor(this.seededRandom() * weightedTypes.length)];
    const content = SPOTLIGHT_CONTENT[randomType];
    
    if (!content || content.length === 0) return null;

    // Use seeded random for consistent content selection
    const randomIndex = Math.floor(this.seededRandom() * content.length);
    const sample = content[randomIndex];
    const designer = this.getCurrentDesigner();

    // Generate consistent ID based on position, type, and content
    const contentHash = this.hashString(sample.title + sample.imageUrl);
    const id = `${randomType}_pos${position}_${contentHash}`;

    // Rotate to next designer occasionally for variety (using seeded random)
    if (this.seededRandom() > 0.7) {
      this.currentDesignerIndex = (this.currentDesignerIndex + 1) % SPOTLIGHT_DESIGNERS.length;
    }

    return {
      id,
      type: randomType,
      ...sample,
      designer: designer.name,
      designerAvatar: designer.avatar,
      isLiked: this.seededRandom() > 0.7, // Consistent like status
      isHighlight: false,
    };
  }

  private getCurrentDesigner() {
    return SPOTLIGHT_DESIGNERS[this.currentDesignerIndex];
  }

  private reset(): void {
    this.itemCount = 0;
    this.designerBlockCount = 0;
    this.lastInspoBoard = 0;
    this.usedIds.clear();
    this.currentDesignerIndex = 0;
    this.seed = 12345; // Reset seed for consistent generation
  }
}

// Utility function to generate designer spotlight feed
export const generateDesignerSpotlightFeed = (itemCount: number = 20): SpotlightFeedItem[] => {
  const generator = new DesignerSpotlightGenerator();
  return generator.generateSpotlightFeed(itemCount);
};

// Utility function to get aspect ratio for different post types
export const getSpotlightAspectRatio = (type: SpotlightItemType): number => {
  switch (type) {
    case 'ImagePost4x5':
      return 4 / 5;
    case 'ImagePost3x4':
      return 3 / 4;
    case 'ImagePost1x1':
    case 'VideoPost1x1':
      return 1;
    case 'VideoPost9x16':
      return 9 / 16;
    case 'InspoBoard_3Collage':
      return 1.2; // Slightly wider for collage
    case 'ThemeStrip_4Vertical':
      return 0.6; // Tall for vertical strip
    case 'Collection_1Big3Mini':
      return 1.1; // Balanced for hero + minis
    case 'SimilarSearches':
      return 0.45; // 183 / 403.98 (total height with 5 containers)
    case 'Rivals':
      return 1; // 183 / 183 (square containers)
    case 'ImagePost183x228':
      return 183 / 228; // 0.8026 - Custom aspect ratio for exact 183x228 dimensions
    case 'ImagePost183x171':
      return 183 / 171; // 1.0702 - Custom aspect ratio for exact 183x171 dimensions
    case 'ImagePost183x213':
      return 183 / 213; // 0.8592 - Custom aspect ratio for exact 183x213 dimensions
    case 'Designer2Highlight':
      return 1; // Square aspect ratio for Designer 2 highlight
    default:
      return 1;
  }
};

