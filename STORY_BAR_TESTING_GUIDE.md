# Story Bar Section - Testing Guide

## Quick Start Testing

### 1. Start the App
```bash
cd /home/codespace/designers_design2
npx expo start
```

### 2. Test Media Loading
- Navigate to Home tab
- Check story bar at top
- Verify avatar images are loading
- Tap on a story to open story viewer
- **Expected:** Images and videos load properly
- **Expected:** No placeholder/loading errors

### 3. Test Double-Tap Heart Animation
- Open any story
- Double-tap anywhere on the screen
- **Expected:** Heart icon appears at tap position
- **Expected:** Heart animates (scale up) and fades out
- **Expected:** Haptic feedback (vibration) on tap
- **Expected:** Story is liked/upvoted

### 4. Test Story Navigation Gestures
- **Tap left side:** Go to previous story segment
- **Tap right side:** Go to next story segment
- **Swipe left:** Go to next user's stories
- **Swipe right:** Go to previous user's stories
- **Expected:** Smooth transitions with animations

### 5. Test Keyboard Handling
- Open a story
- Tap the comment input field
- **Expected:** Keyboard appears
- **Expected:** Input field stays above keyboard (not covered)
- **Expected:** Story pauses automatically
- Type a comment
- Close keyboard
- **Expected:** Story resumes playing

### 6. Test GIF Functionality
- Open a story
- Tap the "GIF" button
- **Expected:** GIF picker opens (1/2 screen height)
- **Expected:** GIFs are visible and animating
- Tap on a GIF
- **Expected:** GIF picker closes
- **Expected:** GIF is selected

### 7. Test Story Ring States
- Go to Home tab
- Look at story bar avatars
- **Active/Unseen stories:** Should have gradient ring (orange → pink → purple)
- **Seen stories:** Should have gray ring
- **No stories:** Should have no ring
- Tap and view a story
- Return to Home tab
- **Expected:** Ring changes from gradient to gray

### 8. Test Story Pause/Resume
- Open a story
- Tap the GIF button
- **Expected:** Story pauses
- Close GIF picker
- **Expected:** Story resumes
- Tap comment input
- **Expected:** Story pauses
- Close keyboard
- **Expected:** Story resumes

---

## Detailed Testing Checklist

### Media Loading Tests
- [ ] Story avatars load in story bar
- [ ] Story images load in viewer
- [ ] Story videos play in viewer
- [ ] GIFs animate in GIF picker
- [ ] No "Failed to load" errors
- [ ] Images cache properly (reload app, images load instantly)
- [ ] Videos cache properly

### Gesture Tests
- [ ] Single tap left navigates to previous
- [ ] Single tap right navigates to next
- [ ] Double tap shows heart animation
- [ ] Double tap triggers like/upvote
- [ ] Swipe left changes user
- [ ] Swipe right changes user
- [ ] Haptic feedback on double-tap
- [ ] Gestures work smoothly (no lag)

### Keyboard Tests
- [ ] Keyboard opens when tapping input
- [ ] Input field stays above keyboard (iOS)
- [ ] Input field stays above keyboard (Android)
- [ ] Story pauses when keyboard opens
- [ ] Story resumes when keyboard closes
- [ ] No overlap between keyboard and input
- [ ] Smooth animations during keyboard transition

### GIF Tests
- [ ] GIF button visible and tappable
- [ ] GIF picker opens to 1/2 screen
- [ ] GIFs are visible in picker
- [ ] GIFs animate (not static images)
- [ ] Search field works
- [ ] GIF selection works
- [ ] Story pauses when picker opens
- [ ] Story resumes when picker closes

### Story Ring Tests
- [ ] Unseen stories have gradient ring
- [ ] Gradient colors: orange → pink → purple
- [ ] Seen stories have gray ring
- [ ] No stories have no ring
- [ ] Ring updates after viewing story
- [ ] Ring state persists after app restart
- [ ] Partial viewed shows gradient ring

### Performance Tests
- [ ] 60fps during story playback
- [ ] No frame drops during animations
- [ ] Smooth heart animation
- [ ] Smooth swipe transitions
- [ ] No memory leaks after viewing multiple stories
- [ ] App doesn't crash after 10+ story views

---

## Known Issues & Limitations

### Current Limitations:
1. **Video Component:** Still using expo-av (consider migrating to expo-video in SDK 54+)
2. **Gesture API:** Using PanResponder (can be upgraded to Gesture Handler API for more gestures)
3. **Story State:** Uses AsyncStorage (should sync with backend API)
4. **Pinch-to-Zoom:** Not yet implemented
5. **Long-Press Hold:** Not yet implemented
6. **Swipe-Down Dismiss:** Not yet implemented

### Expected Behavior:
- ✅ All images/videos load properly
- ✅ Double-tap heart animation works
- ✅ Keyboard never covers input
- ✅ GIFs display and animate
- ✅ Story rings show correct colors
- ✅ Story pauses during interactions
- ✅ Smooth 60fps performance

### Not Expected (Future Features):
- ⏳ Pinch-to-zoom on stories
- ⏳ Long-press to pause
- ⏳ Swipe down to dismiss
- ⏳ Volume/brightness gestures
- ⏳ Story analytics/view counts

---

## Troubleshooting

### Problem: Images not loading
**Solution:**
1. Check internet connection
2. Verify FastImage is installed: `npm list react-native-fast-image`
3. Clear cache: `npx expo start -c`
4. Restart app

### Problem: Heart animation not showing
**Solution:**
1. Verify expo-haptics is installed
2. Check double-tap timing (must be < 300ms between taps)
3. Look for console errors
4. Try single tap first to ensure story is responsive

### Problem: Keyboard covers input
**Solution:**
1. Verify KeyboardAvoidingView is working
2. Check safe area insets
3. Test on physical device (emulator keyboard behavior differs)
4. Check keyboardVerticalOffset value

### Problem: GIFs not animating
**Solution:**
1. Verify FastImage is installed
2. Check GIF URLs are valid
3. Test with known working GIF URL
4. Clear image cache

### Problem: Story ring colors wrong
**Solution:**
1. Check story status in mockStoryData
2. Verify ring gradient colors in StoryRing.tsx
3. Force reload app
4. Clear AsyncStorage

---

## Performance Metrics

### Target Performance:
- **Image Load Time:** < 1 second
- **Frame Rate:** 60fps steady
- **Memory Usage:** < 200MB during story viewing
- **Gesture Response:** < 50ms delay
- **Animation Smoothness:** No dropped frames

### How to Measure:
1. **FPS:** Enable performance monitor in Expo Dev Tools
2. **Memory:** Use React Native Debugger or Xcode/Android Studio profilers
3. **Load Time:** Console.log timestamps
4. **Response Time:** Time between tap and visual feedback

---

## Regression Testing

After any changes, verify:
- [ ] Story bar still displays
- [ ] Stories open correctly
- [ ] Media still loads
- [ ] Gestures still work
- [ ] Keyboard handling still works
- [ ] Ring states still update
- [ ] No new console errors
- [ ] Performance hasn't degraded

---

## Device-Specific Testing

### iOS Testing:
- [ ] Test on iPhone SE (small screen)
- [ ] Test on iPhone 14 (notch)
- [ ] Test on iPad (large screen)
- [ ] Test keyboard behavior (iOS keyboard)
- [ ] Test haptic feedback (iOS haptics)

### Android Testing:
- [ ] Test on Android 11+ device
- [ ] Test on Samsung device
- [ ] Test on Pixel device
- [ ] Test keyboard behavior (Android keyboard)
- [ ] Test various screen sizes

---

## Automated Testing Script

```javascript
// Basic automated test flow
async function testStoryViewer() {
  // 1. Navigate to Home
  await tapElement('HomeTab');
  
  // 2. Open first story
  await tapElement('StoryAvatar[0]');
  await wait(1000);
  
  // 3. Test double-tap
  await doubleTapElement('StoryViewer');
  await assertElementVisible('HeartAnimation');
  await wait(1000);
  
  // 4. Test navigation
  await tapElement('StoryViewer', { x: width - 10, y: height / 2 });
  await wait(500);
  
  // 5. Test keyboard
  await tapElement('CommentInput');
  await assertElementVisible('Keyboard');
  await assertStoryPaused();
  
  // 6. Close and verify
  await hideKeyboard();
  await assertStoryResumed();
  
  console.log('✅ All tests passed!');
}
```

---

## Success Criteria

### Must Pass:
✅ All images load within 2 seconds
✅ Double-tap shows heart animation
✅ Keyboard never covers input field
✅ GIFs animate (not static)
✅ Story rings show correct colors
✅ Story pauses during input
✅ 60fps during playback
✅ No crashes after 10 stories

### Nice to Have:
⭐ Images load within 1 second
⭐ Perfect 60fps (no drops)
⭐ Instant gesture response
⭐ Smooth transitions
⭐ Low memory usage

---

## Report Issues

When reporting issues, please include:
1. Device model and OS version
2. Steps to reproduce
3. Expected behavior
4. Actual behavior
5. Screenshots/screen recording
6. Console errors
7. Network conditions

---

**Last Updated:** October 18, 2025
**Version:** 2.0
**Status:** Ready for Testing ✅

