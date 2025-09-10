import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Image } from 'expo-image';
import {
  ArrowLeft,
  Heart,
  MessageCircle,
  Share2,
  Users,
  Award,
  Clock,
} from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';

// Fashion theme colors
const FASHION_THEME = {
  primary: '#D6C1FF',
  secondary: '#6B3ACF',
  accent: '#FF85A1',
  dark: '#111111',
  light: '#E6E6E6',
  overlay: 'rgba(0, 0, 0, 0.3)',
};

export default function ChallengeView() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={[styles.header, { paddingTop: insets.top + 10 }]}>
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
            <ArrowLeft size={24} color="white" />
          </TouchableOpacity>
          
          <View style={styles.headerCenter}>
            <Text style={styles.headerTitle}>Street Style Elegance</Text>
          </View>
          
          <TouchableOpacity style={styles.shareButton}>
            <Share2 size={24} color="white" />
          </TouchableOpacity>
        </View>

        {/* Challenge Info */}
        <View style={styles.challengeInfo}>
          <LinearGradient
            colors={[FASHION_THEME.primary, FASHION_THEME.secondary]}
            style={styles.challengeGradient}
          >
            <View style={styles.challengeStats}>
              <View style={styles.statItem}>
                <Users size={20} color="white" />
                <Text style={styles.statText}>1,247 participants</Text>
              </View>
              <View style={styles.statItem}>
                <Clock size={20} color="white" />
                <Text style={styles.statText}>2h 15m left</Text>
              </View>
              <View style={styles.statItem}>
                <Award size={20} color="white" />
                <Text style={styles.statText}>500 DC prize</Text>
              </View>
            </View>
          </LinearGradient>
        </View>

        {/* Success Message */}
        <View style={styles.successSection}>
          <View style={styles.successCard}>
            <Text style={styles.successTitle}>🎉 Submission Successful!</Text>
            <Text style={styles.successText}>
              Your fashion shot has been submitted to the challenge. 
              You can now vote on other submissions and track your ranking.
            </Text>
          </View>
        </View>

        {/* Action Buttons */}
        <View style={styles.actionButtons}>
          <TouchableOpacity 
            style={styles.actionButton}
            onPress={() => router.push('/(tabs)/camera')}
          >
            <LinearGradient
              colors={[FASHION_THEME.primary, FASHION_THEME.secondary]}
              style={styles.actionGradient}
            >
              <Text style={styles.actionText}>Take Another Shot</Text>
            </LinearGradient>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={styles.secondaryButton}
            onPress={() => router.push('/(tabs)/home')}
          >
            <Text style={styles.secondaryText}>Back to Home</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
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
  headerTitle: {
    color: 'white',
    fontSize: 18,
    fontWeight: '600',
  },
  shareButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: FASHION_THEME.overlay,
    justifyContent: 'center',
    alignItems: 'center',
  },
  challengeInfo: {
    marginHorizontal: 20,
    marginBottom: 30,
  },
  challengeGradient: {
    borderRadius: 20,
    padding: 20,
  },
  challengeStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  statItem: {
    alignItems: 'center',
    gap: 5,
  },
  statText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '500',
    textAlign: 'center',
  },
  successSection: {
    marginHorizontal: 20,
    marginBottom: 30,
  },
  successCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 20,
    padding: 25,
    alignItems: 'center',
  },
  successTitle: {
    color: FASHION_THEME.primary,
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 15,
    textAlign: 'center',
  },
  successText: {
    color: 'white',
    fontSize: 16,
    lineHeight: 24,
    textAlign: 'center',
  },
  actionButtons: {
    marginHorizontal: 20,
    marginBottom: 30,
    gap: 15,
  },
  actionButton: {
    borderRadius: 25,
    overflow: 'hidden',
  },
  actionGradient: {
    paddingVertical: 16,
    alignItems: 'center',
  },
  actionText: {
    color: 'white',
    fontSize: 18,
    fontWeight: '600',
  },
  secondaryButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    paddingVertical: 16,
    borderRadius: 25,
    alignItems: 'center',
  },
  secondaryText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '500',
  },
});
