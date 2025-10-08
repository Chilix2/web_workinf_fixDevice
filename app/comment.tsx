import React, { useState } from 'react';
import { View, StyleSheet, Pressable, Keyboard } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { CommentSection } from '../components/comment-section/CommentSection';

export default function CommentModal() {
  const router = useRouter();
  const { postId } = useLocalSearchParams();
  const [isTyping, setIsTyping] = useState(false);

  const handleClose = () => {
    router.back();
  };

  const handleUserPress = (userId: string) => {
    router.push(`/(creator)/${userId}`);
  };

  return (
    <View style={[StyleSheet.absoluteFill, { pointerEvents: 'box-none' } as any]}>
      {/* Top 25%: transparent area showing post content */}
      <Pressable
        style={[styles.transparentOverlay, { pointerEvents: isTyping ? 'box-only' : 'none' } as any]}
        onPress={isTyping ? () => Keyboard.dismiss() : undefined}
      />

      {/* Bottom 75%: the comment sheet */}
      <View style={[styles.sheetContainer, { pointerEvents: 'box-none' } as any]}>
        <CommentSection 
          postId={postId as string} 
          onClose={handleClose}
          onUserPress={handleUserPress}
          onTypingChange={setIsTyping}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  transparentOverlay: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  sheetContainer: {
    flex: 3,
  },
});