import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Dimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import DesignersDesignLogo from '../../components/ui/DesignersDesignLogo';
import { responsiveSize } from '../../utils/screenUtils';

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

// iPhone screen breakpoints
const isSmallScreen = screenHeight < 700;
const isMediumScreen = screenHeight >= 700 && screenHeight < 850;

export default function VerificationSuccessScreen() {
  const router = useRouter();
  const [countdown, setCountdown] = useState(10);

  // Auto-navigate after 10 seconds with countdown
  useEffect(() => {
    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          handleContinue();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const handleContinue = () => {
    router.replace('/(onboarding)/personal-info-simple');
  };

  return (
    <SafeAreaView style={styles.container}>
      <LinearGradient
        colors={['#8B5CF6', '#A855F7', '#C084FC']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.gradient}
      >
        <View style={styles.content}>
          {/* Logo Section */}
          <View style={styles.logoSection}>
            <View style={styles.logoContainer}>
              <DesignersDesignLogo 
                width={isSmallScreen ? 120 : isMediumScreen ? 140 : 160} 
                height={isSmallScreen ? 120 : isMediumScreen ? 140 : 160}
                color="#FFFFFF"
              />
            </View>
            
            {/* Success Animation Circle */}
            <View style={styles.successCircle}>
              <View style={styles.checkmark}>
                <Text style={styles.checkmarkText}>✓</Text>
              </View>
            </View>
          </View>

          {/* Message Section */}
          <View style={styles.messageSection}>
            <Text style={styles.welcomeText}>Welcome! 🎉</Text>
            <Text style={styles.mainMessage}>
              Let's start the onboarding to get you the best fashion experience of your life... in a few steps
            </Text>
          </View>

          {/* Action Section */}
          <View style={styles.actionSection}>
            <TouchableOpacity 
              style={styles.continueButton}
              onPress={handleContinue}
              activeOpacity={0.8}
            >
              <LinearGradient
                colors={['#FFFFFF', '#F8FAFC']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.buttonGradient}
              >
                <Text style={styles.buttonText}>Let's Get Started</Text>
              </LinearGradient>
            </TouchableOpacity>
            
            <View style={styles.timerContainer}>
              <View style={styles.timerCircle}>
                <Text style={styles.timerText}>{countdown}</Text>
              </View>
              <Text style={styles.autoText}>Auto-continuing in {countdown} second{countdown !== 1 ? 's' : ''}...</Text>
            </View>
          </View>

          {/* Decorative Elements */}
          <View style={styles.decorativeElements}>
            <View style={[styles.floatingCircle, styles.circle1]} />
            <View style={[styles.floatingCircle, styles.circle2]} />
            <View style={[styles.floatingCircle, styles.circle3]} />
          </View>
        </View>
      </LinearGradient>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  gradient: {
    flex: 1,
  },
  content: {
    flex: 1,
    paddingHorizontal: responsiveSize(24),
    justifyContent: 'space-between',
    paddingTop: responsiveSize(40),
    paddingBottom: responsiveSize(60),
  },
  logoSection: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
    position: 'relative',
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: responsiveSize(30),
  },
  successCircle: {
    width: responsiveSize(80),
    height: responsiveSize(80),
    borderRadius: responsiveSize(40),
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  checkmark: {
    width: responsiveSize(50),
    height: responsiveSize(50),
    borderRadius: responsiveSize(25),
    backgroundColor: '#10B981',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#10B981',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  checkmarkText: {
    color: '#FFFFFF',
    fontSize: responsiveSize(24),
    fontWeight: 'bold',
  },
  messageSection: {
    alignItems: 'center',
    paddingHorizontal: responsiveSize(20),
  },
  welcomeText: {
    fontSize: responsiveSize(28),
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: responsiveSize(16),
    textAlign: 'center',
  },
  mainMessage: {
    fontSize: responsiveSize(18),
    color: 'rgba(255, 255, 255, 0.9)',
    textAlign: 'center',
    lineHeight: responsiveSize(26),
    fontWeight: '500',
  },
  actionSection: {
    alignItems: 'center',
  },
  continueButton: {
    width: '100%',
    borderRadius: responsiveSize(16),
    marginBottom: responsiveSize(16),
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 12,
  },
  buttonGradient: {
    paddingVertical: responsiveSize(18),
    paddingHorizontal: responsiveSize(32),
    borderRadius: responsiveSize(16),
    alignItems: 'center',
  },
  buttonText: {
    color: '#8B5CF6',
    fontSize: responsiveSize(18),
    fontWeight: 'bold',
  },
  timerContainer: {
    alignItems: 'center',
    gap: responsiveSize(12),
  },
  timerCircle: {
    width: responsiveSize(60),
    height: responsiveSize(60),
    borderRadius: responsiveSize(30),
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.4)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  timerText: {
    color: '#FFFFFF',
    fontSize: responsiveSize(24),
    fontWeight: 'bold',
  },
  autoText: {
    color: 'rgba(255, 255, 255, 0.8)',
    fontSize: responsiveSize(14),
    textAlign: 'center',
    fontWeight: '500',
  },
  decorativeElements: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    pointerEvents: 'none',
  },
  floatingCircle: {
    position: 'absolute',
    borderRadius: 50,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
  circle1: {
    width: responsiveSize(60),
    height: responsiveSize(60),
    top: '15%',
    right: '10%',
  },
  circle2: {
    width: responsiveSize(40),
    height: responsiveSize(40),
    bottom: '25%',
    left: '8%',
  },
  circle3: {
    width: responsiveSize(30),
    height: responsiveSize(30),
    top: '35%',
    left: '15%',
  },
});


