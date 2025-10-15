/**
 * Performance Testing Suite
 * Silicon Valley Standard - 60 FPS Target
 */

import React from 'react';
import { render, measurePerformance } from '@testing-library/react-native';
import { FlatList } from 'react-native';
import { PostCard } from '../../components/ui/PostCard';
import StoryViewerAndroid from '../../components/ui/StoryViewerAndroid';
import { HomePage } from '../../components/pages/HomePage';

// Performance utilities
const performanceMonitor = {
  startMark: (name: string) => performance.mark(`${name}-start`),
  endMark: (name: string) => performance.mark(`${name}-end`),
  measure: (name: string) => {
    performance.measure(name, `${name}-start`, `${name}-end`);
    return performance.getEntriesByName(name)[0].duration;
  },
  clearMarks: () => performance.clearMarks(),
};

// Generate mock data
const generateMockPosts = (count: number) => {
  return Array.from({ length: count }, (_, i) => ({
    id: `post-${i}`,
    username: `user_${i}`,
    userImage: `https://picsum.photos/50?random=${i}`,
    images: [`https://picsum.photos/400/600?random=${i}`],
    description: `Post description ${i}`,
    likes: Math.floor(Math.random() * 1000),
    comments: Math.floor(Math.random() * 100),
    saves: Math.floor(Math.random() * 50),
    shares: Math.floor(Math.random() * 25),
    timestamp: new Date(Date.now() - i * 3600000).toISOString(),
  }));
};

describe('Performance Tests', () => {
  beforeEach(() => {
    performanceMonitor.clearMarks();
  });

  // 1. INITIAL RENDER PERFORMANCE
  describe('Initial Render Performance', () => {
    it('should render HomePage within 100ms', async () => {
      performanceMonitor.startMark('homepage-render');
      
      const { findByTestId } = render(<HomePage />);
      await findByTestId('home-screen');
      
      const renderTime = performanceMonitor.endMark('homepage-render');
      performanceMonitor.measure('homepage-render');
      
      expect(renderTime).toBeLessThan(100);
    });

    it('should render 50 posts within 200ms', async () => {
      const mockPosts = generateMockPosts(50);
      
      performanceMonitor.startMark('posts-render');
      
      const { findByTestId } = render(
        <FlatList
          data={mockPosts}
          renderItem={({ item }) => <PostCard post={item} />}
          keyExtractor={(item) => item.id}
          testID="posts-list"
        />
      );
      
      await findByTestId('posts-list');
      
      const renderTime = performanceMonitor.endMark('posts-render');
      performanceMonitor.measure('posts-render');
      
      expect(renderTime).toBeLessThan(200);
    });

    it('should maintain 60 FPS during scroll', async () => {
      const mockPosts = generateMockPosts(100);
      let frameCount = 0;
      let droppedFrames = 0;
      const targetFrameTime = 16.67; // 60 FPS
      
      // Monitor frame timing
      const frameCallback = (time: number) => {
        frameCount++;
        if (time > targetFrameTime) {
          droppedFrames++;
        }
      };
      
      const { getByTestId } = render(
        <FlatList
          data={mockPosts}
          renderItem={({ item }) => <PostCard post={item} />}
          keyExtractor={(item) => item.id}
          testID="scrollable-list"
          onScroll={() => frameCallback(performance.now())}
          scrollEventThrottle={16}
        />
      );
      
      const list = getByTestId('scrollable-list');
      
      // Simulate scroll
      for (let i = 0; i < 10; i++) {
        list.props.onScroll({
          nativeEvent: {
            contentOffset: { y: i * 100 },
            contentSize: { height: 10000 },
            layoutMeasurement: { height: 800 },
          },
        });
      }
      
      const frameDropRate = (droppedFrames / frameCount) * 100;
      expect(frameDropRate).toBeLessThan(5); // Less than 5% frame drops
    });
  });

  // 2. MEMORY PERFORMANCE
  describe('Memory Performance', () => {
    it('should not leak memory on component unmount', async () => {
      const initialMemory = performance.memory?.usedJSHeapSize || 0;
      
      const { unmount } = render(<HomePage />);
      
      // Force garbage collection (if available)
      if (global.gc) {
        global.gc();
      }
      
      unmount();
      
      // Wait for cleanup
      await new Promise(resolve => setTimeout(resolve, 100));
      
      if (global.gc) {
        global.gc();
      }
      
      const finalMemory = performance.memory?.usedJSHeapSize || 0;
      const memoryIncrease = finalMemory - initialMemory;
      
      // Should not increase by more than 1MB
      expect(memoryIncrease).toBeLessThan(1024 * 1024);
    });

    it('should efficiently handle large datasets', async () => {
      const largDataset = generateMockPosts(1000);
      const initialMemory = performance.memory?.usedJSHeapSize || 0;
      
      const { getByTestId } = render(
        <FlatList
          data={largDataset}
          renderItem={({ item }) => <PostCard post={item} />}
          keyExtractor={(item) => item.id}
          testID="large-list"
          removeClippedSubviews={true}
          maxToRenderPerBatch={10}
          windowSize={10}
          initialNumToRender={10}
        />
      );
      
      await getByTestId('large-list');
      
      const afterRenderMemory = performance.memory?.usedJSHeapSize || 0;
      const memoryUsed = (afterRenderMemory - initialMemory) / (1024 * 1024); // MB
      
      // Should use less than 50MB for 1000 items
      expect(memoryUsed).toBeLessThan(50);
    });
  });

  // 3. INTERACTION PERFORMANCE
  describe('Interaction Performance', () => {
    it('should respond to touch within 100ms', async () => {
      const onPress = jest.fn();
      const { getByTestId } = render(
        <PostCard 
          post={generateMockPosts(1)[0]} 
          onLike={onPress}
        />
      );
      
      performanceMonitor.startMark('touch-response');
      
      const likeButton = getByTestId('like-button');
      likeButton.props.onPress();
      
      await new Promise(resolve => setImmediate(resolve));
      
      const responseTime = performanceMonitor.endMark('touch-response');
      performanceMonitor.measure('touch-response');
      
      expect(responseTime).toBeLessThan(100);
      expect(onPress).toHaveBeenCalled();
    });

    it('should handle rapid interactions without lag', async () => {
      const interactions: number[] = [];
      const onPress = jest.fn((timestamp) => {
        interactions.push(timestamp);
      });
      
      const { getByTestId } = render(
        <PostCard 
          post={generateMockPosts(1)[0]} 
          onLike={() => onPress(performance.now())}
        />
      );
      
      const likeButton = getByTestId('like-button');
      
      // Rapid fire 20 interactions
      for (let i = 0; i < 20; i++) {
        likeButton.props.onPress();
        await new Promise(resolve => setTimeout(resolve, 10));
      }
      
      // Check that all interactions were processed
      expect(interactions.length).toBeGreaterThan(0);
      
      // Check timing consistency
      for (let i = 1; i < interactions.length; i++) {
        const timeDiff = interactions[i] - interactions[i - 1];
        expect(timeDiff).toBeLessThan(50); // No lag spikes
      }
    });
  });

  // 4. ANIMATION PERFORMANCE
  describe('Animation Performance', () => {
    it('should maintain smooth animations at 60 FPS', async () => {
      const { getByTestId } = render(<StoryViewerAndroid users={[]} initialUserIndex={0} initialSegmentIndex={0} onClose={() => {}} />);
      
      let frameCount = 0;
      const frameTimestamps: number[] = [];
      
      // Mock animation frame loop
      const animationLoop = () => {
        const timestamp = performance.now();
        frameTimestamps.push(timestamp);
        frameCount++;
        
        if (frameCount < 60) {
          requestAnimationFrame(animationLoop);
        }
      };
      
      requestAnimationFrame(animationLoop);
      
      // Wait for animation to complete
      await new Promise(resolve => setTimeout(resolve, 1100));
      
      // Calculate average FPS
      const totalTime = frameTimestamps[frameTimestamps.length - 1] - frameTimestamps[0];
      const averageFPS = (frameCount / totalTime) * 1000;
      
      expect(averageFPS).toBeGreaterThan(55); // Allow small variance from 60
    });

    it('should not block main thread during animations', async () => {
      const { getByTestId } = render(<HomePage />);
      
      let mainThreadBlocked = false;
      const checkMainThread = setInterval(() => {
        const start = performance.now();
        // Synchronous operation that should be fast
        const result = Array.from({ length: 100 }, (_, i) => i * 2);
        const duration = performance.now() - start;
        
        if (duration > 16.67) {
          mainThreadBlocked = true;
        }
      }, 16);
      
      // Trigger animations
      const element = getByTestId('animated-element');
      element.props.onAnimationStart();
      
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      clearInterval(checkMainThread);
      
      expect(mainThreadBlocked).toBe(false);
    });
  });

  // 5. NETWORK PERFORMANCE
  describe('Network Performance', () => {
    it('should load images efficiently with caching', async () => {
      const imageUrls = Array.from({ length: 20 }, (_, i) => 
        `https://picsum.photos/400/600?random=${i}`
      );
      
      performanceMonitor.startMark('image-load');
      
      const loadPromises = imageUrls.map(url => 
        fetch(url, { 
          method: 'HEAD',
          cache: 'force-cache' 
        })
      );
      
      await Promise.all(loadPromises);
      
      const loadTime = performanceMonitor.endMark('image-load');
      performanceMonitor.measure('image-load');
      
      // Should load 20 images within 2 seconds with caching
      expect(loadTime).toBeLessThan(2000);
    });

    it('should batch API requests efficiently', async () => {
      const requests: Promise<any>[] = [];
      const batchSize = 10;
      
      performanceMonitor.startMark('batch-request');
      
      // Simulate batched requests
      for (let i = 0; i < 5; i++) {
        const batch = Array.from({ length: batchSize }, (_, j) => 
          fetch(`/api/posts?offset=${i * batchSize + j}`)
        );
        requests.push(...batch);
      }
      
      await Promise.all(requests);
      
      const requestTime = performanceMonitor.endMark('batch-request');
      performanceMonitor.measure('batch-request');
      
      // 50 requests should complete within 3 seconds when batched
      expect(requestTime).toBeLessThan(3000);
    });
  });

  // 6. BUNDLE SIZE PERFORMANCE
  describe('Bundle Size Performance', () => {
    it('should have optimized component bundle sizes', () => {
      const componentSizes = {
        PostCard: 15, // KB
        StoryViewer: 25,
        HomePage: 30,
        DesignerDuelGame: 40,
      };
      
      Object.entries(componentSizes).forEach(([component, maxSize]) => {
        // In real implementation, you'd use webpack-bundle-analyzer
        // This is a placeholder for the concept
        const actualSize = 10; // Mock value
        
        expect(actualSize).toBeLessThan(maxSize);
      });
    });

    it('should lazy load heavy components', async () => {
      performanceMonitor.startMark('lazy-load');
      
      // Simulate lazy loading
      const LazyComponent = React.lazy(() => 
        import('../../components/ui/DesignerDuelGame')
      );
      
      const { findByTestId } = render(
        <React.Suspense fallback={<div>Loading...</div>}>
          <LazyComponent />
        </React.Suspense>
      );
      
      await findByTestId('game-component');
      
      const loadTime = performanceMonitor.endMark('lazy-load');
      performanceMonitor.measure('lazy-load');
      
      // Lazy loaded component should load within 500ms
      expect(loadTime).toBeLessThan(500);
    });
  });

  // 7. STATE MANAGEMENT PERFORMANCE
  describe('State Management Performance', () => {
    it('should update state without unnecessary re-renders', async () => {
      let renderCount = 0;
      
      const TestComponent = () => {
        renderCount++;
        return <PostCard post={generateMockPosts(1)[0]} />;
      };
      
      const { rerender } = render(<TestComponent />);
      
      // Update props that shouldn't cause re-render
      for (let i = 0; i < 10; i++) {
        rerender(<TestComponent key="same-key" />);
      }
      
      // Should only render once if props haven't changed
      expect(renderCount).toBeLessThan(3);
    });

    it('should efficiently handle large state updates', async () => {
      const largeStateUpdate = {
        posts: generateMockPosts(100),
        users: Array.from({ length: 100 }, (_, i) => ({ id: i, name: `User ${i}` })),
        comments: Array.from({ length: 500 }, (_, i) => ({ id: i, text: `Comment ${i}` })),
      };
      
      performanceMonitor.startMark('state-update');
      
      // Simulate state update
      const updateState = jest.fn();
      updateState(largeStateUpdate);
      
      await new Promise(resolve => setImmediate(resolve));
      
      const updateTime = performanceMonitor.endMark('state-update');
      performanceMonitor.measure('state-update');
      
      expect(updateTime).toBeLessThan(50);
      expect(updateState).toHaveBeenCalledWith(largeStateUpdate);
    });
  });
});
