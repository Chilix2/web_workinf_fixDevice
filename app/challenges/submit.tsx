import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  TextInput,
  Alert,
  Dimensions,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Image } from 'expo-image';
import {
  ArrowLeft,
  Hash,
  Users,
  Clock,
  Award,
  Send,
  Heart,
  MessageCircle,
  Share2,
  Tag,
} from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';

const { width } = Dimensions.get('window');

// Fashion theme colors
const FASHION_THEME = {
  primary: '#D6C1FF',
  secondary: '#6B3ACF',
  accent: '#FF85A1',
  dark: '#111111',
  light: '#E6E6E6',
  overlay: 'rgba(0, 0, 0, 0.3)',
};

// Mock challenge data
const CURRENT_CHALLENGE = {
  id: 'challenge_001',
  title: 'Street Style Elegance',
  description: 'Capture your most sophisticated street style look. Think high fashion meets urban cool.',
  hashtags: ['#StreetStyleElegance', '#FashionForward', '#UrbanChic'],
  participants: 1247,
  timeLeft: '2h 15m',
  prize: '500 DC',
  image: 'https://images.pexels.com/photos/1926769/pexels-photo-1926769.jpeg',
};

// Mock user submission
const USER_SUBMISSION = {
  imageUri: 'https://images.pexels.com/photos/7679720/pexels-photo-7679720.jpeg',
  caption: 'My take on street style elegance ✨',
  hashtags: ['#StreetStyleElegance', '#FashionForward'],
};

export default function ChallengeSubmit() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  
  // State
  const [caption, setCaption] = useState(USER_SUBMISSION.caption);
  const [hashtags, setHashtags] = useState(USER_SUBMISSION.hashtags.join(' '));
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Submit to challenge
  const submitToChallenge = async () => {
    setIsSubmitting(true);
    
    // Simulate API call
    setTimeout(() => {
      setIsSubmitting(false);
      Alert.alert(
        'Submission Successful! 🎉',
        'Your fashion shot has been submitted to the challenge. Good luck!',
        [
          {
            text: 'View Challenge',
            onPress: () => router.push('/challenges/view'),
          },
          {
            text: 'Back to Camera',
            onPress: () => router.push('/(tabs)/camera'),
          },
        ]
      );
    }, 2000);
  };

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={[styles.header, { paddingTop: insets.top + 10 }]}>
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
            <ArrowLeft size={24} color="white" />
          </TouchableOpacity>
          
          <View style={styles.headerCenter}>
            <Text style={styles.headerTitle}>Submit to Challenge</Text>
          </View>
          
          <View style={styles.headerRight} />
        </View>

        {/* Challenge Info */}
        <View style={styles.challengeInfo}>
          <LinearGradient
            colors={[FASHION_THEME.primary, FASHION_THEME.secondary]}
            style={styles.challengeGradient}
          >
            <View style={styles.challengeHeader}>
              <Text style={styles.challengeTitle}>{CURRENT_CHALLENGE.title}</Text>
              <View style={styles.challengeStats}>
                <View style={styles.statItem}>
                  <Users size={16} color="white" />
                  <Text style={styles.statText}>{CURRENT_CHALLENGE.participants}</Text>
                </View>
                <View style={styles.statItem}>
                  <Clock size={16} color="white" />
                  <Text style={styles.statText}>{CURRENT_CHALLENGE.timeLeft}</Text>
                </View>
                <View style={styles.statItem}>
                  <Award size={16} color="white" />
                  <Text style={styles.statText}>{CURRENT_CHALLENGE.prize}</Text>
                </View>
              </View>
            </View>
            
            <Text style={styles.challengeDescription}>
              {CURRENT_CHALLENGE.description}
            </Text>
            
            <View style={styles.hashtagContainer}>
              {CURRENT_CHALLENGE.hashtags.map((tag, index) => (
                <View key={index} style={styles.hashtag}>
                  <Hash size={12} color="white" />
                  <Text style={styles.hashtagText}>{tag}</Text>
                </View>
              ))}
            </View>
          </LinearGradient>
        </View>

        {/* User Submission */}
        <View style={styles.submissionSection}>
          <Text style={styles.sectionTitle}>Your Submission</Text>
          
          <View style={styles.imageContainer}>
            <Image
              source={{ uri: USER_SUBMISSION.imageUri }}
              style={styles.submissionImage}
              contentFit="cover"
            />
            <View style={styles.imageOverlay}>
              <Text style={styles.imageOverlayText}>Your Fashion Shot</Text>
            </View>
          </View>

          {/* Caption Input */}
          <View style={styles.inputContainer}>
            <Text style={styles.inputLabel}>Caption</Text>
            <TextInput
              style={styles.captionInput}
              placeholder="Describe your look..."
              placeholderTextColor="rgba(255, 255, 255, 0.6)"
              value={caption}
              onChangeText={setCaption}
              multiline
              numberOfLines={3}
            />
          </View>

          {/* Hashtags Input */}
          <View style={styles.inputContainer}>
            <Text style={styles.inputLabel}>Hashtags</Text>
            <TextInput
              style={styles.hashtagInput}
              placeholder="#StreetStyleElegance #FashionForward"
              placeholderTextColor="rgba(255, 255, 255, 0.6)"
              value={hashtags}
              onChangeText={setHashtags}
            />
            <View style={styles.suggestedHashtags}>
              {CURRENT_CHALLENGE.hashtags.map((tag, index) => (
                <TouchableOpacity
                  key={index}
                  style={styles.suggestedTag}
                  onPress={() => {
                    const currentTags = hashtags.split(' ').filter(t => t.trim());
                    if (!currentTags.includes(tag)) {
                      setHashtags([...currentTags, tag].join(' '));
                    }
                  }}
                >
                  <Text style={styles.suggestedTagText}>{tag}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Submission Preview */}
          <View style={styles.previewSection}>
            <Text style={styles.previewTitle}>Preview</Text>
            <View style={styles.previewCard}>
              <Image
                source={{ uri: USER_SUBMISSION.imageUri }}
                style={styles.previewImage}
                contentFit="cover"
              />
              <View style={styles.previewContent}>
                <Text style={styles.previewCaption}>{caption}</Text>
                <Text style={styles.previewHashtags}>{hashtags}</Text>
                <View style={styles.previewActions}>
                  <TouchableOpacity style={styles.previewAction}>
                    <Heart size={16} color="rgba(255, 255, 255, 0.7)" />
                    <Text style={styles.previewActionText}>0</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.previewAction}>
                    <MessageCircle size={16} color="rgba(255, 255, 255, 0.7)" />
                    <Text style={styles.previewActionText}>0</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.previewAction}>
                    <Share2 size={16} color="rgba(255, 255, 255, 0.7)" />
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          </View>
        </View>
      </ScrollView>

      {/* Submit Button */}
      <View style={[styles.submitContainer, { paddingBottom: insets.bottom + 20 }]}>
        <TouchableOpacity
          style={[styles.submitButton, isSubmitting && styles.submittingButton]}
          onPress={submitToChallenge}
          disabled={isSubmitting}
        >
          <LinearGradient
            colors={[FASHION_THEME.primary, FASHION_THEME.secondary]}
            style={styles.submitGradient}
          >
            {isSubmitting ? (
              <Text style={styles.submitText}>Submitting...</Text>
            ) : (
              <>
                <Send size={20} color="white" />
                <Text style={styles.submitText}>Submit to Challenge</Text>
              </>
            )}
          </LinearGradient>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: FASHION_THEME.dark,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: FASHION_THEME.overlay,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerCenter: {
    flex: 1,
    alignItems: 'center',
  },
  headerRight: {
    width: 44,
  },
  headerTitle: {
    color: 'white',
    fontSize: 18,
    fontWeight: '600',
  },
  challengeInfo: {
    marginHorizontal: 20,
    marginBottom: 30,
  },
  challengeGradient: {
    borderRadius: 20,
    padding: 20,
  },
  challengeHeader: {
    marginBottom: 15,
  },
  challengeTitle: {
    color: 'white',
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 10,
  },
  challengeStats: {
    flexDirection: 'row',
    gap: 20,
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  statText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '500',
  },
  challengeDescription: {
    color: 'white',
    fontSize: 16,
    lineHeight: 24,
    marginBottom: 15,
  },
  hashtagContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  hashtag: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 15,
    gap: 3,
  },
  hashtagText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '500',
  },
  submissionSection: {
    marginHorizontal: 20,
    marginBottom: 30,
  },
  sectionTitle: {
    color: 'white',
    fontSize: 20,
    fontWeight: '600',
    marginBottom: 15,
  },
  imageContainer: {
    position: 'relative',
    marginBottom: 20,
  },
  submissionImage: {
    width: '100%',
    height: 300,
    borderRadius: 20,
  },
  imageOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    padding: 15,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
  },
  imageOverlayText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  inputContainer: {
    marginBottom: 20,
  },
  inputLabel: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
  },
  captionInput: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 15,
    padding: 15,
    color: 'white',
    fontSize: 16,
    minHeight: 80,
    textAlignVertical: 'top',
  },
  hashtagInput: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 15,
    padding: 15,
    color: 'white',
    fontSize: 16,
  },
  suggestedHashtags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 10,
  },
  suggestedTag: {
    backgroundColor: FASHION_THEME.overlay,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  suggestedTagText: {
    color: FASHION_THEME.primary,
    fontSize: 12,
    fontWeight: '500',
  },
  previewSection: {
    marginBottom: 30,
  },
  previewTitle: {
    color: 'white',
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 15,
  },
  previewCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 15,
    overflow: 'hidden',
  },
  previewImage: {
    width: '100%',
    height: 200,
  },
  previewContent: {
    padding: 15,
  },
  previewCaption: {
    color: 'white',
    fontSize: 16,
    marginBottom: 8,
  },
  previewHashtags: {
    color: FASHION_THEME.primary,
    fontSize: 14,
    marginBottom: 12,
  },
  previewActions: {
    flexDirection: 'row',
    gap: 20,
  },
  previewAction: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  previewActionText: {
    color: 'rgba(255, 255, 255, 0.7)',
    fontSize: 14,
  },
  submitContainer: {
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  submitButton: {
    borderRadius: 25,
    overflow: 'hidden',
  },
  submittingButton: {
    opacity: 0.7,
  },
  submitGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    gap: 10,
  },
  submitText: {
    color: 'white',
    fontSize: 18,
    fontWeight: '600',
  },
});
