import React, { useState } from 'react';
import { View, StyleSheet, Text } from 'react-native';
import EngagementBar from './EngagementBar';

const EngagementBarDemo: React.FC = () => {
  const [post, setPost] = useState({
    id: 'demo-post',
    upvotes: 1250,
    downvotes: 45,
    comments: 89,
    shares: 23,
    isLiked: false,
    isDisliked: false,
    isCommented: false,
    isShared: false,
    isSaved: false,
  });

  const [user, setUser] = useState({
    id: 'demo-user',
    isFollowing: false,
  });

  const handleUpvote = (postId: string) => {
    console.log('Upvote clicked!', postId);
    setPost(prev => ({
      ...prev,
      isLiked: !prev.isLiked,
      upvotes: prev.isLiked ? prev.upvotes - 1 : prev.upvotes + 1,
    }));
  };

  const handleDownvote = (postId: string) => {
    console.log('Downvote clicked!', postId);
    setPost(prev => ({
      ...prev,
      isDisliked: !prev.isDisliked,
      downvotes: prev.isDisliked ? prev.downvotes - 1 : prev.downvotes + 1,
    }));
  };

  const handleComment = (postId: string) => {
    console.log('Comment clicked!', postId);
    setPost(prev => ({
      ...prev,
      isCommented: !prev.isCommented,
    }));
  };

  const handleShare = (postId: string) => {
    console.log('Share clicked!', postId);
    setPost(prev => ({
      ...prev,
      isShared: !prev.isShared,
      shares: prev.isShared ? prev.shares - 1 : prev.shares + 1,
    }));
  };

  const handleSave = (postId: string) => {
    console.log('Save clicked!', postId);
    setPost(prev => ({
      ...prev,
      isSaved: !prev.isSaved,
    }));
  };

  const handleFollow = (userId: string) => {
    console.log('Follow clicked!', userId);
    setUser(prev => ({
      ...prev,
      isFollowing: !prev.isFollowing,
    }));
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Engagement Bar Demo</Text>
      <Text style={styles.subtitle}>
        Tap buttons to see animations!{'\n'}
        Tap upvote 4 times quickly for super upvote! 🔥
      </Text>
      
      <EngagementBar
        post={post}
        user={user}
        onUpvote={handleUpvote}
        onDownvote={handleDownvote}
        onComment={handleComment}
        onShare={handleShare}
        onSave={handleSave}
        onFollow={handleFollow}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  title: {
    color: 'white',
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 10,
    textAlign: 'center',
  },
  subtitle: {
    color: 'rgba(255, 255, 255, 0.7)',
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 40,
    lineHeight: 22,
  },
});

export default EngagementBarDemo;
