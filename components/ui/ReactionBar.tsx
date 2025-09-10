import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

type ReactionBarProps = {
  onReactionSelect: (emoji: string) => void;
  visible: boolean;
};

const REACTIONS = ['🔥', '❤️', '😍', '👏', '😂', '💯', '🙌', '✨'];

export default function ReactionBar({ onReactionSelect, visible }: ReactionBarProps) {
  if (!visible) return null;

  return (
    <LinearGradient
      colors={["#fafe43", "#ff9a9e"]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 0 }}
      style={styles.container}
    >
      {REACTIONS.map((emoji, index) => (
        <TouchableOpacity
          key={index}
          style={styles.reactionButton}
          onPress={() => onReactionSelect(emoji)}
        >
          <Text style={styles.emoji}>{emoji}</Text>
        </TouchableOpacity>
      ))}
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderTopLeftRadius: 8,
    borderTopRightRadius: 8,
  },
  reactionButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  emoji: {
    fontSize: 18,
  },
});