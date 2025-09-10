import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Animated,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { CheckCircle } from 'lucide-react-native';
import { supabase } from '../../lib/supabase';
import { responsiveSize } from '../../utils/screenUtils';
// Confetti will be added later with a web-compatible library

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

export default function CompletedScreen() {
  const router = useRouter();
  const [userName, setUserName] = useState('');
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.5)).current;
  // const confettiRef = useRef<any>(null);

  useEffect(() => {
    loadUserName();
    startAnimations();
  }, []);

  const loadUserName = async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (session?.user) {
        const name = session.user.user_metadata?.name || 'there';
        setUserName(name);
      }
    } catch (error) {
      console.error('Error loading user name:', error);
    }
  };

  const startAnimations = () => {
    // Start animations
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 1000,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        tension: 10,
        friction: 2,
        useNativeDriver: true,
      }),
    ]).start();

    // Confetti animation would trigger here
  };

  const handleContinue = () => {
    router.replace('/(tabs)/home');
  };

  return (
    <SafeAreaView style={styles.container}>

      
      <Animated.View
        style={[
          styles.content,
          {
            opacity: fadeAnim,
            transform: [{ scale: scaleAnim }],
          },
        ]}
      >
        {/* Success Icon */}
        <View style={styles.iconContainer}>
          <View style={styles.iconBackground}>
            <CheckCircle size={60} color="#10B981" />
          </View>
        </View>

        {/* Welcome Message */}
        <Text style={styles.title}>Welcome{userName ? `, ${userName}` : ''}! 🎉</Text>
        <Text style={styles.subtitle}>
          Your profile is all set up and you're ready to explore the world of fashion!
        </Text>

        {/* Features List */}
        <View style={styles.featuresContainer}>
          <Text style={styles.featuresTitle}>What you can do now:</Text>
          <View style={styles.featuresList}>
            <Text style={styles.featureItem}>✨ Discover personalized fashion</Text>
            <Text style={styles.featureItem}>👗 Get outfit recommendations</Text>
            <Text style={styles.featureItem}>🛍️ Shop your perfect size</Text>
            <Text style={styles.featureItem}>💬 Connect with designers</Text>
            <Text style={styles.featureItem}>📸 Share your style</Text>
          </View>
        </View>

        {/* Continue Button */}
        <TouchableOpacity style={styles.button} onPress={handleContinue}>
          <Text style={styles.buttonText}>Start Exploring</Text>
        </TouchableOpacity>
      </Animated.View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  content: {
    flex: 1,
    paddingHorizontal: responsiveSize(24),
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconContainer: {
    marginBottom: responsiveSize(32),
  },
  iconBackground: {
    width: responsiveSize(120),
    height: responsiveSize(120),
    borderRadius: responsiveSize(60),
    backgroundColor: '#D1FAE5',
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: responsiveSize(28),
    fontWeight: 'bold',
    color: '#111827',
    textAlign: 'center',
    marginBottom: responsiveSize(12),
  },
  subtitle: {
    fontSize: responsiveSize(16),
    color: '#6B7280',
    textAlign: 'center',
    marginBottom: responsiveSize(40),
    paddingHorizontal: responsiveSize(20),
  },
  featuresContainer: {
    width: '100%',
    marginBottom: responsiveSize(40),
  },
  featuresTitle: {
    fontSize: responsiveSize(18),
    fontWeight: '600',
    color: '#374151',
    marginBottom: responsiveSize(16),
    textAlign: 'center',
  },
  featuresList: {
    backgroundColor: '#F9FAFB',
    borderRadius: responsiveSize(16),
    padding: responsiveSize(20),
  },
  featureItem: {
    fontSize: responsiveSize(15),
    color: '#4B5563',
    marginBottom: responsiveSize(12),
    lineHeight: responsiveSize(22),
  },
  button: {
    backgroundColor: '#8B5CF6',
    borderRadius: responsiveSize(12),
    paddingVertical: responsiveSize(16),
    paddingHorizontal: responsiveSize(48),
    shadowColor: '#8B5CF6',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  buttonText: {
    color: '#ffffff',
    fontSize: responsiveSize(18),
    fontWeight: '600',
  },
});