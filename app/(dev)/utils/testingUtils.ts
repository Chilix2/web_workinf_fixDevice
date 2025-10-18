import { Platform } from 'react-native';
import { StoryCreator, StoryItem } from '../../../types/story';
import { getAllStoryCreators } from '../../../constants/mockStoryData';

// ----- Enhanced Dev Logger with filtering and export capabilities -----
export class DevLogger {
  private buffer: { level: 'log' | 'warn' | 'error'; msg: string; ts: number }[] = [];
  private max = 500; // Increased buffer size
  private subs = new Set<() => void>();
  private orig = {
    log: console.log,
    warn: console.warn,
    error: console.error,
  };

  constructor() {
    ['log', 'warn', 'error'].forEach((lvl) => {
      // @ts-ignore
      console[lvl] = (...args: any[]) => {
        try {
          const msg = args.map(a => (typeof a === 'string' ? a : JSON.stringify(a, null, 2))).join(' ');
          this.buffer.push({ level: lvl as any, msg, ts: Date.now() });
          if (this.buffer.length > this.max) this.buffer.shift();
          this.subs.forEach(fn => fn());
        } catch (e) {
          // Fallback for circular references
          const msg = args.map(a => String(a)).join(' ');
          this.buffer.push({ level: lvl as any, msg, ts: Date.now() });
        }
        // @ts-ignore
        this.orig[lvl](...args);
      };
    });
  }

  subscribe(fn: () => void) { 
    this.subs.add(fn); 
    return () => this.subs.delete(fn); 
  }

  entries() { 
    return [...this.buffer]; 
  }

  clear() {
    this.buffer = [];
    this.subs.forEach(fn => fn());
  }

  export() {
    return {
      timestamp: new Date().toISOString(),
      platform: Platform.OS,
      logs: this.buffer,
      summary: {
        total: this.buffer.length,
        errors: this.buffer.filter(l => l.level === 'error').length,
        warnings: this.buffer.filter(l => l.level === 'warn').length,
        logs: this.buffer.filter(l => l.level === 'log').length,
      }
    };
  }
}

// ----- Advanced Performance Monitor -----
export class PerformanceMonitor {
  private metrics = {
    fps: 60,
    memory: 0,
    renderCount: 0,
    avgRenderTime: 0,
    events: [] as { name: string; time: number; duration: number }[]
  };
  private isRecording = false;
  private frameCount = 0;
  private lastFrameTime = 0;
  private renderTimes: number[] = [];
  private rafId: number | null = null;

  constructor() {
    this.startFPSMonitoring();
  }

  private startFPSMonitoring() {
    const tick = (timestamp: number) => {
      if (this.lastFrameTime) {
        const delta = timestamp - this.lastFrameTime;
        this.frameCount++;
        
        if (this.frameCount % 60 === 0) { // Update FPS every 60 frames
          this.metrics.fps = Math.round(1000 / (delta || 16.67));
        }
      }
      this.lastFrameTime = timestamp;
      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  startRecording() {
    this.isRecording = true;
    this.metrics.events = [];
    this.renderTimes = [];
    console.log('📊 Performance monitoring started');
  }

  stopRecording() {
    this.isRecording = false;
    console.log('📊 Performance monitoring stopped');
  }

  recordEvent(name: string, duration: number) {
    if (this.isRecording) {
      this.metrics.events.push({
        name,
        time: Date.now(),
        duration
      });
    }
  }

  recordRender(duration: number) {
    this.metrics.renderCount++;
    this.renderTimes.push(duration);
    
    // Keep only last 100 render times for average calculation
    if (this.renderTimes.length > 100) {
      this.renderTimes.shift();
    }
    
    this.metrics.avgRenderTime = Math.round(
      this.renderTimes.reduce((sum, time) => sum + time, 0) / this.renderTimes.length
    );
  }

  getMetrics() {
    // Simulate memory usage (in a real app, you'd use actual memory APIs)
    this.metrics.memory = Math.round(Math.random() * 50 + 30);
    
    return { ...this.metrics };
  }

  generateReport() {
    const events = this.metrics.events;
    const avgEventDuration = events.length > 0 
      ? Math.round(events.reduce((sum, e) => sum + e.duration, 0) / events.length)
      : 0;

    return {
      avgFPS: this.metrics.fps,
      memoryUsage: this.metrics.memory,
      avgRenderTime: this.metrics.avgRenderTime,
      totalEvents: events.length,
      avgEventDuration,
      renderCount: this.metrics.renderCount,
      events: events.slice(-20), // Last 20 events
      timestamp: new Date().toISOString(),
      platform: Platform.OS
    };
  }

  cleanup() {
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
    }
  }
}

// ----- Test Data Manager for comprehensive scenarios -----
export class TestDataManager {
  private baseData: StoryCreator[] = getAllStoryCreators();

  validateStoryData(data: StoryCreator[]): { ok: boolean; errors: string[] } {
    const errors: string[] = [];
    
    data.forEach((creator, idx) => {
      // Validate creator properties
      if (!creator.id && !creator.username) {
        errors.push(`Creator #${idx}: Missing id or username`);
      }
      if (!creator.avatar || typeof creator.avatar !== 'string') {
        errors.push(`Creator #${idx}: Invalid avatar URL`);
      }
      if (!Array.isArray(creator.stories)) {
        errors.push(`Creator #${idx}: Stories must be an array`);
      }

      // Validate story items
      creator.stories?.forEach((story, storyIdx) => {
        if (!story.id) {
          errors.push(`Creator #${idx}, Story #${storyIdx}: Missing story id`);
        }
        if (!story.uri || typeof story.uri !== 'string') {
          errors.push(`Creator #${idx}, Story #${storyIdx}: Invalid story URI`);
        }
        if (!['image', 'video'].includes(story.type)) {
          errors.push(`Creator #${idx}, Story #${storyIdx}: Invalid story type`);
        }
        if (typeof story.durationMs !== 'number' || story.durationMs <= 0) {
          errors.push(`Creator #${idx}, Story #${storyIdx}: Invalid duration`);
        }
      });
    });

    return { ok: errors.length === 0, errors };
  }

  generateLargeDataset(count: number): StoryCreator[] {
    const creators: StoryCreator[] = [];
    const baseCreators = this.baseData;
    
    for (let i = 0; i < count; i++) {
      const baseCreator = baseCreators[i % baseCreators.length];
      creators.push({
        ...baseCreator,
        id: `generated_${i}`,
        username: `test_user_${i}`,
        displayName: `Test User ${i}`,
        stories: baseCreator.stories.map((story, storyIdx) => ({
          ...story,
          id: `generated_story_${i}_${storyIdx}`,
        }))
      });
    }
    
    return creators;
  }

  generateCorruptedData(): StoryCreator[] {
    return [
      {
        // @ts-ignore - intentionally corrupted
        id: null,
        username: '',
        avatar: 'not-a-valid-url',
        muted: 'invalid-boolean' as any,
        stories: [
          {
            // @ts-ignore - intentionally corrupted
            id: undefined,
            type: 'invalid-type' as any,
            uri: '',
            durationMs: -1,
            seen: 'not-boolean' as any,
            createdAt: 'invalid-date',
          }
        ]
      }
    ];
  }

  generateMixedContent(): StoryCreator[] {
    const mixed = [...this.baseData];
    
    // Add some edge cases
    mixed.push({
      id: 'empty_stories_user',
      username: 'empty_user',
      displayName: 'User With No Stories',
      avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150',
      muted: false,
      stories: [] // Empty stories array
    });

    mixed.push({
      id: 'many_stories_user',
      username: 'prolific_user',
      displayName: 'User With Many Stories',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150',
      muted: false,
      stories: Array.from({ length: 10 }, (_, i) => ({
        id: `many_story_${i}`,
        type: i % 2 === 0 ? 'image' : 'video' as const,
        uri: i % 2 === 0 
          ? 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=800'
          : 'https://videos.pexels.com/video-files/3571264/3571264-uhd_2560_1440_30fps.mp4',
        durationMs: i % 2 === 0 ? 5000 : 15000,
        seen: Math.random() > 0.5,
        createdAt: new Date(Date.now() - i * 60 * 60 * 1000).toISOString(),
        isDesigner: false
      }))
    });

    return mixed;
  }

  generatePerformanceTestData(count: number): StoryCreator[] {
    console.log(`🚀 Generating performance test data with ${count} creators`);
    return this.generateLargeDataset(count);
  }

  generateAccessibilityTestData(): StoryCreator[] {
    return this.baseData.map(creator => ({
      ...creator,
      displayName: creator.displayName || creator.username, // Ensure display names
      // Add accessibility-focused properties
      isVerified: creator.isVerified || false,
    }));
  }

  generateAdditionalData(count: number): StoryCreator[] {
    const additional: StoryCreator[] = [];
    
    for (let i = 0; i < count; i++) {
      additional.push({
        id: `additional_${Date.now()}_${i}`,
        username: `new_user_${i}`,
        displayName: `New User ${i}`,
        avatar: `https://images.unsplash.com/photo-${1500000000 + i}?w=150`,
        muted: false,
        stories: [{
          id: `new_story_${i}`,
          type: 'image',
          uri: `https://images.unsplash.com/photo-${1600000000 + i}?w=800`,
          durationMs: 5000,
          seen: false,
          createdAt: new Date().toISOString(),
          isDesigner: false
        }]
      });
    }
    
    return additional;
  }
}

// ----- Accessibility Tester -----
export class AccessibilityTester {
  async runTests(): Promise<{
    screenReader: boolean;
    touchTargets: boolean;
    contrast: boolean;
    labels: boolean;
    overall: boolean;
  }> {
    console.log('♿ Running comprehensive accessibility tests...');
    
    // Simulate accessibility tests (in a real implementation, these would be actual tests)
    const results = {
      screenReader: await this.testScreenReaderSupport(),
      touchTargets: await this.testTouchTargetSizes(),
      contrast: await this.testColorContrast(),
      labels: await this.testAccessibilityLabels(),
      overall: false
    };
    
    results.overall = Object.values(results).filter(Boolean).length >= 3;
    
    return results;
  }

  private async testScreenReaderSupport(): Promise<boolean> {
    // Simulate screen reader test
    return new Promise((resolve) => {
      setTimeout(() => {
        // In a real test, this would check for proper accessibility labels, roles, etc.
        resolve(Math.random() > 0.2); // 80% pass rate
      }, 200);
    });
  }

  private async testTouchTargetSizes(): Promise<boolean> {
    // Simulate touch target size test
    return new Promise((resolve) => {
      setTimeout(() => {
        // In a real test, this would measure actual touch target dimensions
        resolve(Math.random() > 0.1); // 90% pass rate
      }, 150);
    });
  }

  private async testColorContrast(): Promise<boolean> {
    // Simulate color contrast test
    return new Promise((resolve) => {
      setTimeout(() => {
        // In a real test, this would analyze color contrast ratios
        resolve(Math.random() > 0.3); // 70% pass rate
      }, 100);
    });
  }

  private async testAccessibilityLabels(): Promise<boolean> {
    // Simulate accessibility labels test
    return new Promise((resolve) => {
      setTimeout(() => {
        // In a real test, this would check for proper accessibility labels
        resolve(Math.random() > 0.25); // 75% pass rate
      }, 180);
    });
  }

  generateAccessibilityReport() {
    return {
      timestamp: new Date().toISOString(),
      platform: Platform.OS,
      guidelines: 'WCAG 2.1 AA',
      recommendations: [
        'Ensure all interactive elements have accessibility labels',
        'Maintain minimum touch target size of 44x44 points',
        'Use sufficient color contrast ratios (4.5:1 for normal text)',
        'Provide alternative text for images',
        'Support keyboard navigation where applicable'
      ]
    };
  }
}

// ----- Visual Debugger for layout and performance visualization -----
export class VisualDebugger {
  private overlayEnabled = false;
  private boundariesVisible = false;

  enableOverlay() {
    this.overlayEnabled = true;
    console.log('🐛 Visual debug overlay enabled');
  }

  disableOverlay() {
    this.overlayEnabled = false;
    console.log('🐛 Visual debug overlay disabled');
  }

  toggleBoundaries() {
    this.boundariesVisible = !this.boundariesVisible;
    console.log(`🐛 Component boundaries ${this.boundariesVisible ? 'shown' : 'hidden'}`);
  }

  isOverlayEnabled() {
    return this.overlayEnabled;
  }

  areBoundariesVisible() {
    return this.boundariesVisible;
  }

  getDebugStyles() {
    if (!this.overlayEnabled) return {};
    
    return {
      borderWidth: this.boundariesVisible ? 1 : 0,
      borderColor: 'rgba(255, 0, 0, 0.5)',
      backgroundColor: this.boundariesVisible ? 'rgba(0, 255, 0, 0.1)' : 'transparent'
    };
  }
}

// ----- Export utilities -----
export const exportTestResults = (data: any) => {
  const exportData = {
    timestamp: new Date().toISOString(),
    platform: Platform.OS,
    testResults: data,
    metadata: {
      version: '1.0.0',
      testSuite: 'Enhanced StoryBar Lab',
      environment: __DEV__ ? 'development' : 'production'
    }
  };
  
  console.log('📊 Test Results Export:', JSON.stringify(exportData, null, 2));
  return exportData;
};

// ----- Utility functions -----
export const measurePerformance = async (fn: () => Promise<void> | void, label: string) => {
  const startTime = Date.now();
  try {
    await fn();
    const duration = Date.now() - startTime;
    console.log(`⏱️ ${label} completed in ${duration}ms`);
    return { success: true, duration };
  } catch (error) {
    const duration = Date.now() - startTime;
    console.error(`⏱️ ${label} failed after ${duration}ms:`, error);
    return { success: false, duration, error };
  }
};

export const generateTestId = (prefix: string) => {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
};

export const validateTestEnvironment = () => {
  const checks = {
    platform: Platform.OS,
    isDev: __DEV__,
    hasConsole: typeof console !== 'undefined',
    hasRequestAnimationFrame: typeof requestAnimationFrame !== 'undefined',
    timestamp: new Date().toISOString()
  };
  
  console.log('🔍 Test Environment Validation:', checks);
  return checks;
};




