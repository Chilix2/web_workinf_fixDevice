import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Image, Dimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import DesignersDesignLogo from '../components/ui/DesignersDesignLogo';
import AppleLogo from '../components/ui/AppleLogo';
import EmailIcon from '../components/ui/EmailIcon';

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

// iPhone screen breakpoints
const isSmallScreen = screenHeight < 700; // iPhone SE, Mini
const isMediumScreen = screenHeight >= 700 && screenHeight < 850; // iPhone 12, 13, 14
const isLargeScreen = screenHeight >= 850; // iPhone Pro Max, Plus

export default function SplashScreen() {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        {/* Logo */}
        <View style={styles.logoContainer}>
          <DesignersDesignLogo 
            width={isSmallScreen ? 140 : isMediumScreen ? 160 : 180} 
            height={isSmallScreen ? 140 : isMediumScreen ? 160 : 180} 
          />
        </View>

        {/* Main Content */}
        <View style={styles.mainContent}>
          {/* Create Account Button */}
          <TouchableOpacity 
            style={styles.createAccountButton}
            onPress={() => router.push('/(auth)/simple-signup')}
          >
            <Text style={styles.createAccountText}>Create Account</Text>
          </TouchableOpacity>

          {/* Log in Link */}
          <TouchableOpacity 
            style={styles.loginButton}
            onPress={() => router.push('/(auth)/simple-signin')}
          >
            <Text style={styles.loginText}>Log in</Text>
          </TouchableOpacity>

          {/* Divider */}
          <View style={styles.dividerContainer}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerText}>or continue with</Text>
            <View style={styles.dividerLine} />
          </View>

          {/* Social Login Options */}
          <View style={styles.socialButtons}>
            {/* Google */}
            <TouchableOpacity 
              style={styles.socialButton}
              onPress={() => {
                // TODO: Implement Google OAuth
                console.log('Google login not implemented yet');
              }}
            >
              <Image 
                source={{ uri: 'https://developers.google.com/identity/images/g-logo.png' }}
                style={styles.googleIcon}
              />
              <Text style={styles.socialButtonText}>Sign in with Google</Text>
            </TouchableOpacity>

            {/* Apple */}
            <TouchableOpacity 
              style={styles.socialButton}
              onPress={() => {
                // TODO: Implement Apple OAuth
                console.log('Apple login not implemented yet');
              }}
            >
              <View style={styles.appleIconContainer}>
                <AppleLogo width={18} height={18} color="#ffffff" />
              </View>
              <Text style={styles.socialButtonText}>Sign in with Apple</Text>
            </TouchableOpacity>

            {/* Email */}
            <TouchableOpacity 
              style={styles.socialButton}
              onPress={() => router.push('/(auth)/simple-signin')}
            >
              <View style={styles.mailIconContainer}>
                <EmailIcon width={16} height={16} color="#ffffff" />
              </View>
              <Text style={styles.socialButtonText}>Sign in with Email</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Terms and Privacy */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>
            By continuing, you agree to Designer Design's{' '}
            <Text style={styles.footerLink}>Terms of Service</Text>
            {' '}and acknowledge you've read our{' '}
            <Text style={styles.footerLink}>Privacy Policy</Text>
          </Text>
        </View>
      </View>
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
    paddingHorizontal: screenWidth * 0.08, // 8% of screen width
    justifyContent: 'space-between',
  },
  logoContainer: {
    alignItems: 'center',
    marginTop: isSmallScreen ? 40 : isMediumScreen ? 60 : 80,
    marginBottom: isSmallScreen ? 10 : 20,
  },
  mainContent: {
    flex: 1,
    justifyContent: 'center',
    paddingBottom: isSmallScreen ? 40 : 60,
  },
  createAccountButton: {
    backgroundColor: '#8B5CF6',
    borderRadius: 12,
    paddingVertical: isSmallScreen ? 14 : 16,
    alignItems: 'center',
    marginBottom: isSmallScreen ? 12 : 16,
    shadowColor: '#8B5CF6',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  createAccountText: {
    color: '#ffffff',
    fontSize: isSmallScreen ? 16 : 18,
    fontWeight: '600',
  },
  loginButton: {
    paddingVertical: isSmallScreen ? 12 : 16,
    alignItems: 'center',
    marginBottom: isSmallScreen ? 24 : 32,
  },
  loginText: {
    color: '#374151',
    fontSize: isSmallScreen ? 15 : 16,
    fontWeight: '500',
  },
  dividerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 24,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#E5E7EB',
  },
  dividerText: {
    color: '#9CA3AF',
    fontSize: 14,
    marginHorizontal: 16,
  },
  socialButtons: {
    gap: 12,
  },
  socialButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 16,
    backgroundColor: '#ffffff',
  },
  googleIcon: {
    width: 20,
    height: 20,
    marginRight: 12,
  },
  appleIconContainer: {
    width: 22,
    height: 22,
    marginRight: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#000000',
    borderRadius: 4,
  },

  mailIconContainer: {
    width: 22,
    height: 22,
    marginRight: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#4F46E5',
    borderRadius: 4,
  },

  socialButtonText: {
    color: '#374151',
    fontSize: 16,
    fontWeight: '500',
  },
  footer: {
    paddingBottom: 24,
  },
  footerText: {
    color: '#9CA3AF',
    fontSize: 12,
    textAlign: 'center',
    lineHeight: 18,
  },
  footerLink: {
    color: '#8B5CF6',
    textDecorationLine: 'underline',
  },
});