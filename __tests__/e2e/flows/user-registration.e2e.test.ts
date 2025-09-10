/**
 * E2E Test: User Registration Flow
 * Silicon Valley Standard - Complete User Journey Testing
 */

import { device, element, by, expect as detoxExpect, waitFor } from 'detox';

describe('User Registration Flow - E2E', () => {
  // Setup
  beforeAll(async () => {
    await device.launchApp({
      newInstance: true,
      permissions: {
        notifications: 'YES',
        camera: 'YES',
        photos: 'YES',
      },
      launchArgs: {
        detoxPrintBusyIdleResources: 'YES',
        detoxURLBlacklistRegex: '.*analytics.*',
      },
    });
  });

  beforeEach(async () => {
    await device.reloadReactNative();
  });

  // COMPLETE USER REGISTRATION JOURNEY
  describe('Full Registration Journey', () => {
    it('should complete entire registration flow from landing to first post', async () => {
      // Step 1: Landing Page
      await detoxExpect(element(by.id('welcome-screen'))).toBeVisible();
      await element(by.id('get-started-button')).tap();

      // Step 2: Choose Registration Method
      await waitFor(element(by.id('signup-screen')))
        .toBeVisible()
        .withTimeout(5000);
      
      await detoxExpect(element(by.text('Join Designers Den'))).toBeVisible();
      await element(by.id('signup-email-button')).tap();

      // Step 3: Enter Email
      await waitFor(element(by.id('email-input')))
        .toBeVisible()
        .withTimeout(3000);
      
      const uniqueEmail = `test_${Date.now()}@example.com`;
      await element(by.id('email-input')).typeText(uniqueEmail);
      await element(by.id('email-continue-button')).tap();

      // Step 4: Create Password
      await waitFor(element(by.id('password-input')))
        .toBeVisible()
        .withTimeout(3000);
      
      await element(by.id('password-input')).typeText('SecurePass123!');
      await element(by.id('password-confirm-input')).typeText('SecurePass123!');
      
      // Verify password strength indicator
      await detoxExpect(element(by.id('password-strength-strong'))).toBeVisible();
      await element(by.id('password-continue-button')).tap();

      // Step 5: Profile Setup - Username
      await waitFor(element(by.id('username-input')))
        .toBeVisible()
        .withTimeout(3000);
      
      const uniqueUsername = `user_${Date.now()}`;
      await element(by.id('username-input')).typeText(uniqueUsername);
      
      // Check username availability
      await waitFor(element(by.id('username-available')))
        .toBeVisible()
        .withTimeout(5000);
      
      await element(by.id('username-continue-button')).tap();

      // Step 6: Profile Setup - Personal Info
      await waitFor(element(by.id('profile-setup-screen')))
        .toBeVisible()
        .withTimeout(3000);
      
      await element(by.id('display-name-input')).typeText('Test User');
      await element(by.id('bio-input')).typeText('Fashion enthusiast and designer');
      
      // Select profile type
      await element(by.id('profile-type-designer')).tap();
      await detoxExpect(element(by.id('profile-type-designer'))).toHaveToggleValue(true);
      
      await element(by.id('profile-continue-button')).tap();

      // Step 7: Profile Photo
      await waitFor(element(by.id('photo-upload-screen')))
        .toBeVisible()
        .withTimeout(3000);
      
      // Test skip option first
      await element(by.id('skip-photo-button')).tap();

      // Step 8: Interest Selection
      await waitFor(element(by.id('interests-screen')))
        .toBeVisible()
        .withTimeout(3000);
      
      // Select multiple interests
      const interests = ['Streetwear', 'Vintage', 'Sustainable Fashion', 'Luxury'];
      for (const interest of interests) {
        await element(by.text(interest)).tap();
      }
      
      // Verify minimum selection requirement
      await detoxExpect(element(by.id('interests-counter'))).toHaveText('4 selected');
      await element(by.id('interests-continue-button')).tap();

      // Step 9: Follow Suggestions
      await waitFor(element(by.id('follow-suggestions-screen')))
        .toBeVisible()
        .withTimeout(5000);
      
      // Follow at least 3 accounts
      await element(by.id('follow-button-0')).tap();
      await element(by.id('follow-button-1')).tap();
      await element(by.id('follow-button-2')).tap();
      
      await element(by.id('suggestions-continue-button')).tap();

      // Step 10: Permission Requests
      await waitFor(element(by.id('permissions-screen')))
        .toBeVisible()
        .withTimeout(3000);
      
      // Handle notification permission
      await element(by.id('enable-notifications-button')).tap();
      // System dialog handled by device.launchApp permissions
      
      // Step 11: Welcome Tutorial
      await waitFor(element(by.id('tutorial-screen')))
        .toBeVisible()
        .withTimeout(3000);
      
      // Swipe through tutorial
      for (let i = 0; i < 3; i++) {
        await element(by.id('tutorial-carousel')).swipe('left');
        await waitFor(element(by.id(`tutorial-step-${i + 1}`)))
          .toBeVisible()
          .withTimeout(2000);
      }
      
      await element(by.id('finish-tutorial-button')).tap();

      // Step 12: Verify Home Screen
      await waitFor(element(by.id('home-screen')))
        .toBeVisible()
        .withTimeout(5000);
      
      // Verify all main navigation tabs
      await detoxExpect(element(by.id('tab-home'))).toBeVisible();
      await detoxExpect(element(by.id('tab-search'))).toBeVisible();
      await detoxExpect(element(by.id('tab-upload'))).toBeVisible();
      await detoxExpect(element(by.id('tab-community'))).toBeVisible();
      await detoxExpect(element(by.id('tab-profile'))).toBeVisible();

      // Step 13: Create First Post
      await element(by.id('tab-upload')).tap();
      await waitFor(element(by.id('upload-screen')))
        .toBeVisible()
        .withTimeout(3000);
      
      // Select photo from gallery
      await element(by.id('select-from-gallery-button')).tap();
      await element(by.id('photo-0')).tap();
      await element(by.id('photo-select-done')).tap();
      
      // Add caption
      await element(by.id('caption-input')).typeText('My first post! #fashion #ootd');
      
      // Tag products
      await element(by.id('tag-products-button')).tap();
      await element(by.id('product-search')).typeText('dress');
      await waitFor(element(by.id('product-result-0')))
        .toBeVisible()
        .withTimeout(3000);
      await element(by.id('product-result-0')).tap();
      await element(by.id('tag-done-button')).tap();
      
      // Publish post
      await element(by.id('publish-button')).tap();
      
      // Verify post creation success
      await waitFor(element(by.id('post-success-toast')))
        .toBeVisible()
        .withTimeout(5000);
      
      // Navigate to profile to verify post
      await element(by.id('tab-profile')).tap();
      await waitFor(element(by.id('profile-screen')))
        .toBeVisible()
        .withTimeout(3000);
      
      await detoxExpect(element(by.id('posts-count'))).toHaveText('1');
      await detoxExpect(element(by.id('profile-post-0'))).toBeVisible();
    });
  });

  // ERROR HANDLING TESTS
  describe('Registration Error Handling', () => {
    it('should handle duplicate email gracefully', async () => {
      await element(by.id('get-started-button')).tap();
      await element(by.id('signup-email-button')).tap();
      
      // Use existing email
      await element(by.id('email-input')).typeText('existing@example.com');
      await element(by.id('email-continue-button')).tap();
      
      await waitFor(element(by.text('This email is already registered')))
        .toBeVisible()
        .withTimeout(3000);
      
      await detoxExpect(element(by.id('use-different-email-button'))).toBeVisible();
      await detoxExpect(element(by.id('login-instead-button'))).toBeVisible();
    });

    it('should validate password requirements', async () => {
      await element(by.id('get-started-button')).tap();
      await element(by.id('signup-email-button')).tap();
      await element(by.id('email-input')).typeText('new@example.com');
      await element(by.id('email-continue-button')).tap();
      
      // Test weak password
      await element(by.id('password-input')).typeText('weak');
      
      await detoxExpect(element(by.id('password-error'))).toBeVisible();
      await detoxExpect(element(by.text('Password must be at least 8 characters'))).toBeVisible();
      await detoxExpect(element(by.id('password-continue-button'))).toBeDisabled();
    });

    it('should handle network errors during registration', async () => {
      // Simulate offline mode
      await device.setURLBlacklist(['.*']);
      
      await element(by.id('get-started-button')).tap();
      await element(by.id('signup-email-button')).tap();
      await element(by.id('email-input')).typeText('test@example.com');
      await element(by.id('email-continue-button')).tap();
      
      await waitFor(element(by.id('network-error-banner')))
        .toBeVisible()
        .withTimeout(5000);
      
      await detoxExpect(element(by.text('No internet connection'))).toBeVisible();
      await detoxExpect(element(by.id('retry-button'))).toBeVisible();
      
      // Restore network
      await device.clearURLBlacklist();
      await element(by.id('retry-button')).tap();
      
      await waitFor(element(by.id('password-input')))
        .toBeVisible()
        .withTimeout(5000);
    });
  });

  // PERFORMANCE TESTS
  describe('Registration Performance', () => {
    it('should complete registration within acceptable time limits', async () => {
      const startTime = Date.now();
      
      await element(by.id('get-started-button')).tap();
      await element(by.id('signup-email-button')).tap();
      
      const email = `perf_test_${Date.now()}@example.com`;
      await element(by.id('email-input')).typeText(email);
      await element(by.id('email-continue-button')).tap();
      
      await element(by.id('password-input')).typeText('TestPass123!');
      await element(by.id('password-confirm-input')).typeText('TestPass123!');
      await element(by.id('password-continue-button')).tap();
      
      await element(by.id('username-input')).typeText(`user_${Date.now()}`);
      await element(by.id('username-continue-button')).tap();
      
      await element(by.id('skip-remaining-button')).tap();
      
      await waitFor(element(by.id('home-screen')))
        .toBeVisible()
        .withTimeout(10000);
      
      const endTime = Date.now();
      const totalTime = endTime - startTime;
      
      // Registration should complete within 30 seconds
      expect(totalTime).toBeLessThan(30000);
    });
  });

  // ACCESSIBILITY TESTS
  describe('Registration Accessibility', () => {
    it('should be navigable with accessibility features', async () => {
      // Enable accessibility mode
      await device.launchApp({
        newInstance: true,
        launchArgs: {
          accessibilityMode: 'true',
        },
      });
      
      await detoxExpect(element(by.label('Get Started'))).toBeVisible();
      await element(by.label('Get Started')).tap();
      
      await detoxExpect(element(by.label('Sign up with email'))).toBeVisible();
      await element(by.label('Sign up with email')).tap();
      
      await detoxExpect(element(by.label('Email address'))).toBeVisible();
      await element(by.label('Email address')).typeText('access@example.com');
      
      await detoxExpect(element(by.label('Continue'))).toBeVisible();
      await element(by.label('Continue')).tap();
    });
  });

  // EDGE CASES
  describe('Registration Edge Cases', () => {
    it('should handle app backgrounding during registration', async () => {
      await element(by.id('get-started-button')).tap();
      await element(by.id('signup-email-button')).tap();
      await element(by.id('email-input')).typeText('background@example.com');
      
      // Simulate app backgrounding
      await device.sendToHome();
      await device.launchApp({ newInstance: false });
      
      // Should restore to the same step
      await detoxExpect(element(by.id('email-input'))).toBeVisible();
      await detoxExpect(element(by.id('email-input'))).toHaveText('background@example.com');
    });

    it('should handle rapid navigation between steps', async () => {
      await element(by.id('get-started-button')).tap();
      await element(by.id('signup-email-button')).tap();
      
      // Rapidly go back and forth
      for (let i = 0; i < 5; i++) {
        await element(by.id('back-button')).tap();
        await element(by.id('signup-email-button')).tap();
      }
      
      // Should still be functional
      await element(by.id('email-input')).typeText('rapid@example.com');
      await element(by.id('email-continue-button')).tap();
      
      await waitFor(element(by.id('password-input')))
        .toBeVisible()
        .withTimeout(3000);
    });
  });
});
