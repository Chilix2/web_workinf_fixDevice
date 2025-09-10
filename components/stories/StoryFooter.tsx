import React, { useState, useRef } from 'react';
import { View, TextInput, TouchableOpacity, StyleSheet, Text, KeyboardAvoidingView, Platform, Animated } from 'react-native';
import { Send, Share, ExternalLink, Heart } from 'lucide-react-native';
import { BlurView } from 'expo-blur';

interface StoryFooterProps {
  onSendReply: (text: string) => void;
  onQuickReact: (emoji: string) => void;
  onShare: () => void;
  onLinkPress?: () => void;
  linkUrl?: string;
  onPauseChange?: (paused: boolean) => void;
  onSmartDismiss?: () => void;
  onOpenContainer?: (containerType: string) => void;
  onSharePress?: () => void; // New prop for share functionality
}

const quickReactions = ['❤️', '😍', '😂', '😮', '😢', '👏'];

export default function StoryFooter({ 
  onSendReply, 
  onQuickReact, 
  onShare, 
  onLinkPress,
  linkUrl,
  onPauseChange,
  onSmartDismiss,
  onOpenContainer
}: StoryFooterProps) {
  const [replyText, setReplyText] = useState('');
  const reactionAnimations = useRef<{ [key: string]: Animated.Value }>({});

  const handleSendReply = () => {
    if (replyText.trim()) {
      console.log('📤 SEND BUTTON: Sending reply:', replyText.trim());
      onSendReply(replyText.trim());
      setReplyText('');
    } else {
      console.log('⚠️ SEND BUTTON: Empty text, not sending');
    }
  };

  const handleTextFocus = () => {
    onPauseChange?.(true);
    // Smart dismiss any open containers when typing starts
    onSmartDismiss?.();
    console.log('Text input focused - smart dismissing containers');
  };

  const handleTextBlur = () => {
    onPauseChange?.(false);
    // Resume story progression when typing ends
    console.log('Text input blurred - resuming story');
  };

  const handleTextChange = (text: string) => {
    // Auto-close containers if user starts typing
    if (text.length > 0) {
      console.log('Text changed - auto-closing containers');
    }
  };

  const handleQuickReactionPress = (emoji: string) => {
    console.log(`😀 QUICK REACTION: ${emoji} pressed`);
    
    // Initialize animation if not exists
    if (!reactionAnimations.current[emoji]) {
      reactionAnimations.current[emoji] = new Animated.Value(1);
    }
    
    // Reset to 1 before animating
    reactionAnimations.current[emoji].setValue(1);
    
    // Animate scale down and up with better timing
    Animated.sequence([
      Animated.timing(reactionAnimations.current[emoji], {
        toValue: 0.7,
        duration: 80,
        useNativeDriver: true,
      }),
      Animated.timing(reactionAnimations.current[emoji], {
        toValue: 1.3,
        duration: 120,
        useNativeDriver: true,
      }),
      Animated.timing(reactionAnimations.current[emoji], {
        toValue: 1,
        duration: 80,
        useNativeDriver: true,
      }),
    ]).start(() => {
      console.log('✅ ANIMATION: Quick reaction animation completed');
    });
    
    // Smart container management
    console.log('⏸️ QUICK REACTION: Pausing story for reaction');
    onPauseChange?.(true);
    onQuickReact(emoji);
    
    // Auto-resume and smart dismiss after reaction
    setTimeout(() => {
      console.log('▶️ QUICK REACTION: Resuming story and dismissing containers');
      onPauseChange?.(false);
      onSmartDismiss?.();
    }, 1000);
  };

  // Handle like button press with animation
  const handleLikePress = () => {
    console.log('❤️ LIKE BUTTON: Pressed');
    // Call the same function as heart emoji reaction
    handleQuickReactionPress('❤️');
  };

  return (
    <KeyboardAvoidingView 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      {linkUrl && (
        <BlurView intensity={60} style={styles.linkButton}>
          <TouchableOpacity 
            style={styles.linkButtonInner} 
            onPress={() => {
              console.log('🔗 LINK BUTTON: Pressed - URL:', linkUrl);
              onLinkPress?.();
            }}
          >
            <ExternalLink size={16} color="white" />
            <Text style={styles.linkText}>View Link</Text>
          </TouchableOpacity>
        </BlurView>
      )}
      
      <View style={styles.reactionsContainer}>
        {quickReactions.map((emoji) => (
          <BlurView key={emoji} intensity={60} style={styles.reactionButton}>
            <Animated.View style={{ transform: [{ scale: reactionAnimations.current[emoji] || 1 }] }}>
              <TouchableOpacity
                style={styles.reactionButtonInner}
                onPress={() => {
                  console.log('Quick reaction pressed:', emoji);
                  handleQuickReactionPress(emoji);
                }}
                activeOpacity={0.7}
              >
                <Text style={styles.reactionEmoji}>{emoji}</Text>
              </TouchableOpacity>
            </Animated.View>
          </BlurView>
        ))}
      </View>
      
      <View style={styles.inputContainer}>
        <BlurView intensity={60} style={styles.textInput}>
          <TextInput
            style={styles.textInputInner}
            placeholder="Send message..."
            placeholderTextColor="rgba(255,255,255,0.6)"
            value={replyText}
            onChangeText={(text) => {
              setReplyText(text);
              handleTextChange(text);
            }}
            onFocus={handleTextFocus}
            onBlur={handleTextBlur}
            multiline
            maxLength={280}
          />
        </BlurView>
        
        <BlurView intensity={60} style={styles.sendButton}>
          <TouchableOpacity onPress={handleSendReply} style={styles.sendButtonInner}>
            <Send size={20} color="white" />
          </TouchableOpacity>
        </BlurView>
        
        <BlurView intensity={60} style={styles.likeButton}>
          <TouchableOpacity 
            onPress={handleLikePress}
            style={styles.likeButtonInner}
          >
            <Heart size={20} color="white" />
          </TouchableOpacity>
        </BlurView>
        
        <BlurView intensity={60} style={styles.shareButton}>
          <TouchableOpacity 
            onPress={() => {
              console.log('📤 SHARE BUTTON: Pressed');
              onSharePress?.() || onShare();
            }} 
            style={styles.shareButtonInner}
          >
            <Share size={20} color="white" />
          </TouchableOpacity>
        </BlurView>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 50,
    left: 16,
    right: 16,
    zIndex: 10,
  },
  linkButton: {
    borderRadius: 25,
    marginBottom: 12,
    alignSelf: 'flex-start',
    overflow: 'hidden',
  },
  linkButtonInner: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    gap: 8,
  },
  linkText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '500',
  },
  reactionsContainer: {
    flexDirection: 'row',
    marginBottom: 12,
    gap: 8,
  },
  reactionButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    overflow: 'hidden',
  },
  reactionButtonInner: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.2)',
  },
  reactionEmoji: {
    fontSize: 18,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 12,
  },
  textInput: {
    flex: 1,
    borderRadius: 25,
    overflow: 'hidden',
  },
  textInputInner: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 16,
    paddingVertical: 12,
    color: 'white',
    fontSize: 16,
    maxHeight: 100,
  },
  sendButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    overflow: 'hidden',
  },
  sendButtonInner: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.2)',
  },
  likeButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    overflow: 'hidden',
  },
  likeButtonInner: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.2)',
  },
  shareButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    overflow: 'hidden',
  },
  shareButtonInner: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.2)',
  },
});