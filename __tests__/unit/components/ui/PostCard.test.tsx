import React from 'react';
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import { PostCard } from '../../../../components/ui/PostCard';
import { NavigationContainer } from '@react-navigation/native';
import * as Haptics from 'expo-haptics';

// Mock dependencies
jest.mock('expo-haptics');
jest.mock('expo-router', () => ({
  useRouter: () => ({
    push: jest.fn(),
  }),
}));

const mockPost = {
  id: '1',
  username: 'test_user',
  userImage: 'https://example.com/avatar.jpg',
  images: ['https://example.com/post1.jpg'],
  description: 'Test post description',
  likes: 100,
  comments: 25,
  saves: 10,
  shares: 5,
  timestamp: new Date().toISOString(),
  location: 'San Francisco, CA',
  isLiked: false,
  isSaved: false,
  items: [
    {
      id: 'item1',
      brand: 'Designer Brand',
      name: 'Test Item',
      price: 299.99,
      image: 'https://example.com/item.jpg'
    }
  ]
};

describe('PostCard Component', () => {
  // 1. RENDERING TESTS
  describe('Rendering', () => {
    it('should render all post elements correctly', () => {
      const { getByText, getByTestId } = render(
        <NavigationContainer>
          <PostCard post={mockPost} />
        </NavigationContainer>
      );

      expect(getByText('test_user')).toBeTruthy();
      expect(getByText('Test post description')).toBeTruthy();
      expect(getByText('100')).toBeTruthy(); // likes
      expect(getByText('25')).toBeTruthy();  // comments
      expect(getByTestId('post-image-0')).toBeTruthy();
    });

    it('should handle missing optional fields gracefully', () => {
      const minimalPost = {
        ...mockPost,
        location: undefined,
        items: [],
        description: '',
      };

      const { queryByTestId } = render(
        <NavigationContainer>
          <PostCard post={minimalPost} />
        </NavigationContainer>
      );

      expect(queryByTestId('location-text')).toBeNull();
      expect(queryByTestId('items-section')).toBeNull();
    });

    it('should render multiple images with pagination', () => {
      const multiImagePost = {
        ...mockPost,
        images: [
          'https://example.com/1.jpg',
          'https://example.com/2.jpg',
          'https://example.com/3.jpg',
        ],
      };

      const { getByTestId } = render(
        <NavigationContainer>
          <PostCard post={multiImagePost} />
        </NavigationContainer>
      );

      expect(getByTestId('image-pagination')).toBeTruthy();
      expect(getByTestId('pagination-dots').children.length).toBe(3);
    });
  });

  // 2. INTERACTION TESTS
  describe('User Interactions', () => {
    it('should handle like interaction correctly', async () => {
      const onLike = jest.fn();
      const { getByTestId } = render(
        <NavigationContainer>
          <PostCard post={mockPost} onLike={onLike} />
        </NavigationContainer>
      );

      const likeButton = getByTestId('like-button');
      fireEvent.press(likeButton);

      await waitFor(() => {
        expect(onLike).toHaveBeenCalledWith(mockPost.id);
        expect(Haptics.impactAsync).toHaveBeenCalledWith(
          Haptics.ImpactFeedbackStyle.Light
        );
      });
    });

    it('should handle double tap to like', async () => {
      const onLike = jest.fn();
      const { getByTestId } = render(
        <NavigationContainer>
          <PostCard post={mockPost} onLike={onLike} />
        </NavigationContainer>
      );

      const postImage = getByTestId('post-image-0');
      
      // Simulate double tap
      fireEvent(postImage, 'onDoubleTap');

      await waitFor(() => {
        expect(onLike).toHaveBeenCalledWith(mockPost.id);
        expect(getByTestId('like-animation')).toBeTruthy();
      });
    });

    it('should navigate to comments on comment button press', () => {
      const router = require('expo-router').useRouter();
      const { getByTestId } = render(
        <NavigationContainer>
          <PostCard post={mockPost} />
        </NavigationContainer>
      );

      fireEvent.press(getByTestId('comment-button'));
      
      expect(router.push).toHaveBeenCalledWith({
        pathname: '/comment',
        params: { postId: mockPost.id }
      });
    });

    it('should handle share functionality', async () => {
      const onShare = jest.fn();
      const { getByTestId } = render(
        <NavigationContainer>
          <PostCard post={mockPost} onShare={onShare} />
        </NavigationContainer>
      );

      fireEvent.press(getByTestId('share-button'));

      await waitFor(() => {
        expect(onShare).toHaveBeenCalledWith(mockPost);
      });
    });

    it('should handle save/bookmark toggle', async () => {
      const onSave = jest.fn();
      const { getByTestId, rerender } = render(
        <NavigationContainer>
          <PostCard post={mockPost} onSave={onSave} />
        </NavigationContainer>
      );

      const saveButton = getByTestId('save-button');
      fireEvent.press(saveButton);

      expect(onSave).toHaveBeenCalledWith(mockPost.id, true);

      // Test unsave
      rerender(
        <NavigationContainer>
          <PostCard post={{ ...mockPost, isSaved: true }} onSave={onSave} />
        </NavigationContainer>
      );

      fireEvent.press(saveButton);
      expect(onSave).toHaveBeenCalledWith(mockPost.id, false);
    });
  });

  // 3. ACCESSIBILITY TESTS
  describe('Accessibility', () => {
    it('should have proper accessibility labels', () => {
      const { getByLabelText } = render(
        <NavigationContainer>
          <PostCard post={mockPost} />
        </NavigationContainer>
      );

      expect(getByLabelText('Like post')).toBeTruthy();
      expect(getByLabelText('Comment on post')).toBeTruthy();
      expect(getByLabelText('Share post')).toBeTruthy();
      expect(getByLabelText('Save post')).toBeTruthy();
    });

    it('should announce state changes for screen readers', async () => {
      const { getByTestId, rerender } = render(
        <NavigationContainer>
          <PostCard post={mockPost} />
        </NavigationContainer>
      );

      const likeButton = getByTestId('like-button');
      
      expect(likeButton.props.accessibilityState).toEqual({
        selected: false
      });

      rerender(
        <NavigationContainer>
          <PostCard post={{ ...mockPost, isLiked: true }} />
        </NavigationContainer>
      );

      expect(likeButton.props.accessibilityState).toEqual({
        selected: true
      });
    });

    it('should have minimum touch target size', () => {
      const { getByTestId } = render(
        <NavigationContainer>
          <PostCard post={mockPost} />
        </NavigationContainer>
      );

      const touchTargets = [
        'like-button',
        'comment-button',
        'share-button',
        'save-button'
      ];

      touchTargets.forEach(target => {
        const element = getByTestId(target);
        const style = element.props.style;
        
        expect(style.width).toBeGreaterThanOrEqual(44);
        expect(style.height).toBeGreaterThanOrEqual(44);
      });
    });
  });

  // 4. PERFORMANCE TESTS
  describe('Performance', () => {
    it('should lazy load images', () => {
      const { getByTestId } = render(
        <NavigationContainer>
          <PostCard post={mockPost} />
        </NavigationContainer>
      );

      const image = getByTestId('post-image-0');
      expect(image.props.source.cache).toBe('force-cache');
    });

    it('should throttle rapid interactions', async () => {
      const onLike = jest.fn();
      const { getByTestId } = render(
        <NavigationContainer>
          <PostCard post={mockPost} onLike={onLike} />
        </NavigationContainer>
      );

      const likeButton = getByTestId('like-button');
      
      // Rapid clicks
      for (let i = 0; i < 10; i++) {
        fireEvent.press(likeButton);
      }

      await waitFor(() => {
        // Should only register once due to throttling
        expect(onLike).toHaveBeenCalledTimes(1);
      });
    });

    it('should clean up timers and listeners on unmount', () => {
      const { unmount } = render(
        <NavigationContainer>
          <PostCard post={mockPost} />
        </NavigationContainer>
      );

      const clearTimeoutSpy = jest.spyOn(global, 'clearTimeout');
      unmount();

      expect(clearTimeoutSpy).toHaveBeenCalled();
    });
  });

  // 5. ERROR HANDLING TESTS
  describe('Error Handling', () => {
    it('should handle image loading errors', async () => {
      const { getByTestId } = render(
        <NavigationContainer>
          <PostCard post={mockPost} />
        </NavigationContainer>
      );

      const image = getByTestId('post-image-0');
      fireEvent(image, 'onError');

      await waitFor(() => {
        expect(getByTestId('image-error-placeholder')).toBeTruthy();
      });
    });

    it('should handle network errors gracefully', async () => {
      const onLike = jest.fn().mockRejectedValue(new Error('Network error'));
      const { getByTestId, getByText } = render(
        <NavigationContainer>
          <PostCard post={mockPost} onLike={onLike} />
        </NavigationContainer>
      );

      fireEvent.press(getByTestId('like-button'));

      await waitFor(() => {
        expect(getByText('Failed to update. Please try again.')).toBeTruthy();
      });
    });

    it('should validate prop types', () => {
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation();
      
      // @ts-ignore - Intentionally passing wrong props for testing
      render(<PostCard post={null} />);
      
      expect(consoleSpy).toHaveBeenCalled();
      consoleSpy.mockRestore();
    });
  });

  // 6. SNAPSHOT TESTS
  describe('Snapshot Tests', () => {
    it('should match snapshot for default state', () => {
      const tree = render(
        <NavigationContainer>
          <PostCard post={mockPost} />
        </NavigationContainer>
      ).toJSON();

      expect(tree).toMatchSnapshot();
    });

    it('should match snapshot for liked state', () => {
      const tree = render(
        <NavigationContainer>
          <PostCard post={{ ...mockPost, isLiked: true }} />
        </NavigationContainer>
      ).toJSON();

      expect(tree).toMatchSnapshot();
    });
  });

  // 7. INTEGRATION TESTS
  describe('Integration with Store', () => {
    it('should update global state on interaction', async () => {
      const { usePostStore } = require('../../../../store/postStore');
      const updatePost = jest.fn();
      usePostStore.mockReturnValue({ updatePost });

      const { getByTestId } = render(
        <NavigationContainer>
          <PostCard post={mockPost} />
        </NavigationContainer>
      );

      fireEvent.press(getByTestId('like-button'));

      await waitFor(() => {
        expect(updatePost).toHaveBeenCalledWith(mockPost.id, {
          isLiked: true,
          likes: mockPost.likes + 1
        });
      });
    });
  });
});
