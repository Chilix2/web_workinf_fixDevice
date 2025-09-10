import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { ArrowBigUp, ArrowBigDown, Heart } from 'lucide-react-native';
import { activeTheme } from '../../constants/themes';
import { formatSocialNumber } from '../../utils/formatters';

type VoteButtonsProps = {
  upvotes: number;
  downvotes: number;
  isMustHave: boolean;
  isLiked: boolean;
  isDisliked: boolean;
  horizontal?: boolean;
  onUpvote?: () => void;
  onDownvote?: () => void;
};

const VoteButtons: React.FC<VoteButtonsProps> = ({
  upvotes,
  downvotes,
  isMustHave,
  isLiked,
  isDisliked,
  horizontal = false,
  onUpvote,
  onDownvote,
}) => {
  const handleUpvote = () => {
    onUpvote?.();
  };

  const handleDownvote = () => {
    onDownvote?.();
  };

  const getUpvoteColor = () => {
    return isLiked ? '#EF4444' : 'white';
  };

  const getDownvoteColor = () => {
    return isDisliked ? '#3B82F6' : 'white';
  };

  return (
    <View style={[
      styles.container,
      horizontal ? styles.horizontal : styles.vertical
    ]}>
      <TouchableOpacity 
        style={styles.voteButton} 
        onPress={handleUpvote}
        activeOpacity={0.7}
      >
        {isMustHave ? (
          <Heart size={32} color={getUpvoteColor()} fill={getUpvoteColor()} />
        ) : (
          <ArrowBigUp size={32} color={getUpvoteColor()} />
        )}
        <Text style={[styles.voteCount, { color: getUpvoteColor() }]}>
          {formatSocialNumber(upvotes)}
        </Text>
      </TouchableOpacity>
      
      <TouchableOpacity 
        style={styles.voteButton} 
        onPress={handleDownvote}
        activeOpacity={0.7}
      >
        <ArrowBigDown size={32} color={getDownvoteColor()} />
        <Text style={[styles.voteCount, { color: getDownvoteColor() }]}>
          {formatSocialNumber(downvotes)}
        </Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
  },
  vertical: {
    flexDirection: 'column',
    gap: 20,
  },
  horizontal: {
    flexDirection: 'row',
    gap: 20,
  },
  voteButton: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 52,
    height: 52,
  },
  voteCount: {
    fontSize: 12,
    marginTop: 4,
    textShadowColor: 'rgba(0, 0, 0, 0.75)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
});

export default VoteButtons;