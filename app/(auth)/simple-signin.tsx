import React, { useState, useRef, useEffect } from 'react';
import { 
  View, 
  Text, 
  TextInput, 
  TouchableOpacity, 
  StyleSheet, 
  Alert, 
  Dimensions, 
  Animated,
  Vibration,
  Platform
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Eye, EyeOff, AlertCircle, Lock } from 'lucide-react-native';
import { signInWithPassword } from '../../lib/auth';
import { isRateLimited, getRemainingTime } from '../../utils/rateLimitHandler';
import { responsiveSize } from '../../utils/screenUtils';
import { supabase } from '../../lib/supabase';
import { 
  isAccountLocked, 
  recordFailedAttempt, 
  clearFailedAttempts, 
  getRemainingAttempts 
} from '../../utils/loginSecurity';

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');
const isSmallScreen = screenHeight < 700;

export default function SimpleSignInEnhancedScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [emailError, setEmailError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [remainingAttempts, setRemainingAttempts] = useState(5);
  const [isLocked, setIsLocked] = useState(false);
  const [lockoutTime, setLockoutTime] = useState(0);
  
  const router = useRouter();
  
  // Animation refs
  const shakeAnimation = useRef(new Animated.Value(0)).current;
  const emailInputRef = useRef<TextInput>(null);
  const passwordInputRef = useRef<TextInput>(null);

  useEffect(() => {
    checkAccountStatus();
  }, [email]);

  const checkAccountStatus = async () => {
    if (!email) return;
    
    const lockStatus = await isAccountLocked(email);
    setIsLocked(lockStatus.locked);
    setLockoutTime(lockStatus.remainingTime || 0);
    
    if (!lockStatus.locked) {
      const remaining = await getRemainingAttempts(email);
      setRemainingAttempts(remaining);
    }
  };

  const triggerShakeAnimation = () => {
    // Vibrate on error (if available)
    if (Platform.OS !== 'web') {
      Vibration.vibrate(100);
    }
    
    // Shake animation
    Animated.sequence([
      Animated.timing(shakeAnimation, { toValue: 10, duration: 100, useNativeDriver: Platform.OS !== 'web' }),
      Animated.timing(shakeAnimation, { toValue: -10, duration: 100, useNativeDriver: Platform.OS !== 'web' }),
      Animated.timing(shakeAnimation, { toValue: 10, duration: 100, useNativeDriver: Platform.OS !== 'web' }),
      Animated.timing(shakeAnimation, { toValue: 0, duration: 100, useNativeDriver: Platform.OS !== 'web' }),
    ]).start();
  };

  const validateInputs = () => {
    let isValid = true;
    
    // Reset errors
    setEmailError('');
    setPasswordError('');
    
    // Email validation
    if (!email) {
      setEmailError('Email is required');
      isValid = false;
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      setEmailError('Please enter a valid email address');
      isValid = false;
    }
    
    // Password validation
    if (!password) {
      setPasswordError('Password is required');
      isValid = false;
    }
    
    return isValid;
  };

  const handleSignIn = async () => {
    if (!validateInputs()) {
      triggerShakeAnimation();
      return;
    }
    
    // Check if account is locked
    const lockStatus = await isAccountLocked(email);
    if (lockStatus.locked) {
      Alert.alert(
        'Account Temporarily Locked',
        `Too many failed attempts. Please try again in ${lockStatus.remainingTime} minutes.`,
        [{ text: 'OK' }]
      );
      triggerShakeAnimation();
      return;
    }
    
    // Check client-side rate limit
    if (isRateLimited('signin')) {
      const remainingTime = getRemainingTime('signin');
      Alert.alert(
        'Too Many Attempts', 
        `Please wait ${remainingTime} seconds before trying again.`
      );
      triggerShakeAnimation();
      return;
    }
    
    try {
      setLoading(true);
      console.log('🚀 Attempting signin for:', email);
      
      const { data, error } = await signInWithPassword(email, password);
      
      if (error) {
        console.error('❌ Signin error:', error.message);
        
        // Record failed attempt
        const attemptResult = await recordFailedAttempt(email);
        
        // Update UI state
        setRemainingAttempts(5 - attemptResult.attempts);
        setIsLocked(attemptResult.locked);
        if (attemptResult.locked) {
          setLockoutTime(attemptResult.remainingTime || 0);
        }
        
        // Set specific error messages
        if (error.message.includes('Invalid login credentials')) {
          setEmailError('Invalid email or password');
          setPasswordError('Invalid email or password');
        } else if (error.message.includes('Email not confirmed')) {
          setEmailError('Please verify your email address first');
        } else {
          setEmailError('Sign in failed. Please try again.');
        }
        
        // Show appropriate alert
        if (attemptResult.locked) {
          Alert.alert(
            'Account Locked',
            `Too many failed attempts. Your account is temporarily locked for ${attemptResult.remainingTime} minutes.`,
            [{ text: 'OK' }]
          );
        } else {
          const remaining = 5 - attemptResult.attempts;
          Alert.alert(
            'Sign In Failed',
            `Invalid email or password. ${remaining} attempt${remaining !== 1 ? 's' : ''} remaining before account lockout.`,
            [{ text: 'OK' }]
          );
        }
        
        triggerShakeAnimation();
        return;
      }
      
      // Clear failed attempts on successful login
      await clearFailedAttempts(email);
      
      console.log('✅ Signin successful');
      
      // Navigate based on user's onboarding status
      if (data?.session?.user) {
        const { data: profile } = await supabase
          .from('profiles')
          .select('username, outfit_style')
          .eq('id', data.session.user.id)
          .single();
        
        const hasCompletedOnboarding = profile && profile.username && profile.outfit_style;
        
        if (!hasCompletedOnboarding) {
          router.replace('/(onboarding)/personal-info-simple');
        } else {
          router.replace('/(tabs)/home');
        }
      }
    } catch (error: any) {
      console.error('Unexpected error:', error);
      setEmailError('An unexpected error occurred');
      triggerShakeAnimation();
    } finally {
      setLoading(false);
    }
  };

  const handleEmailChange = (text: string) => {
    setEmail(text);
    if (emailError) setEmailError('');
  };

  const handlePasswordChange = (text: string) => {
    setPassword(text);
    if (passwordError) setPasswordError('');
  };

  return (
    <SafeAreaView style={styles.container}>
      <Animated.View 
        style={[
          styles.content,
          { transform: [{ translateX: shakeAnimation }] }
        ]}
      >
        <Text style={styles.title}>Sign In</Text>
        
        {/* Account Status Warning */}
        {isLocked && (
          <View style={styles.warningContainer}>
            <Lock size={20} color="#EF4444" />
            <Text style={styles.warningText}>
              Account locked for {lockoutTime} minutes due to multiple failed attempts
            </Text>
          </View>
        )}
        
        {!isLocked && remainingAttempts < 5 && (
          <View style={styles.attemptsContainer}>
            <AlertCircle size={16} color="#F59E0B" />
            <Text style={styles.attemptsText}>
              {remainingAttempts} attempt{remainingAttempts !== 1 ? 's' : ''} remaining
            </Text>
          </View>
        )}
        
        {/* Email Input */}
        <View style={styles.inputContainer}>
          <TextInput
            ref={emailInputRef}
            style={[
              styles.input,
              emailError && styles.inputError
            ]}
            placeholder="Email"
            value={email}
            onChangeText={handleEmailChange}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            editable={!isLocked}
          />
          {emailError ? (
            <View style={styles.errorContainer}>
              <AlertCircle size={16} color="#EF4444" />
              <Text style={styles.errorText}>{emailError}</Text>
            </View>
          ) : null}
        </View>
        
        {/* Password Input */}
        <View style={styles.inputContainer}>
          <View style={styles.passwordContainer}>
            <TextInput
              ref={passwordInputRef}
              style={[
                styles.passwordInput,
                passwordError && styles.inputError
              ]}
              placeholder="Password"
              value={password}
              onChangeText={handlePasswordChange}
              secureTextEntry={!showPassword}
              editable={!isLocked}
            />
            <TouchableOpacity
              style={styles.eyeButton}
              onPress={() => setShowPassword(!showPassword)}
              disabled={isLocked}
            >
              {showPassword ? (
                <EyeOff size={20} color="#6B7280" />
              ) : (
                <Eye size={20} color="#6B7280" />
              )}
            </TouchableOpacity>
          </View>
          {passwordError ? (
            <View style={styles.errorContainer}>
              <AlertCircle size={16} color="#EF4444" />
              <Text style={styles.errorText}>{passwordError}</Text>
            </View>
          ) : null}
        </View>
        
        {/* Sign In Button */}
        <TouchableOpacity 
          style={[
            styles.button, 
            (loading || isLocked) && styles.buttonDisabled
          ]} 
          onPress={handleSignIn}
          disabled={loading || isLocked}
        >
          <Text style={styles.buttonText}>
            {loading ? 'Signing In...' : isLocked ? 'Account Locked' : 'Sign In'}
          </Text>
        </TouchableOpacity>
        
        {/* Forgot Password Link */}
        <TouchableOpacity 
          onPress={() => router.push('/(auth)/forgot-password')}
          style={styles.forgotPasswordContainer}
        >
          <Text style={styles.forgotPasswordText}>Forgot your password?</Text>
        </TouchableOpacity>
        
        {/* Sign Up Link */}
        <TouchableOpacity onPress={() => router.push('/(auth)/simple-signup')}>
          <Text style={styles.linkText}>Don't have an account? Sign Up</Text>
        </TouchableOpacity>
        
        {/* Back Link */}
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.linkText}>Back to Home</Text>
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
    justifyContent: 'center',
    paddingHorizontal: screenWidth * 0.08,
    paddingVertical: isSmallScreen ? 16 : 20,
  },
  title: {
    fontSize: isSmallScreen ? 22 : 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: isSmallScreen ? 24 : 30,
    color: '#8B5CF6',
  },
  warningContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF2F2',
    borderColor: '#FECACA',
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
    gap: 8,
  },
  warningText: {
    color: '#EF4444',
    fontSize: 14,
    fontWeight: '500',
    flex: 1,
  },
  attemptsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFBEB',
    borderColor: '#FED7AA',
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
    gap: 8,
  },
  attemptsText: {
    color: '#F59E0B',
    fontSize: 14,
    fontWeight: '500',
  },
  inputContainer: {
    marginBottom: isSmallScreen ? 12 : 16,
  },
  input: {
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: isSmallScreen ? 14 : 16,
    fontSize: isSmallScreen ? 15 : 16,
    backgroundColor: '#FFFFFF',
  },
  inputError: {
    borderColor: '#EF4444',
    borderWidth: 2,
    backgroundColor: '#FEF2F2',
  },
  passwordContainer: {
    position: 'relative',
  },
  passwordInput: {
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: isSmallScreen ? 14 : 16,
    paddingRight: 50,
    fontSize: isSmallScreen ? 15 : 16,
    backgroundColor: '#FFFFFF',
  },
  eyeButton: {
    position: 'absolute',
    right: 12,
    top: '50%',
    transform: [{ translateY: -10 }],
    padding: 4,
  },
  errorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
    gap: 4,
  },
  errorText: {
    color: '#EF4444',
    fontSize: 12,
    fontWeight: '500',
  },
  button: {
    backgroundColor: '#8B5CF6',
    paddingVertical: isSmallScreen ? 14 : 16,
    paddingHorizontal: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: isSmallScreen ? 12 : 16,
    shadowColor: '#8B5CF6',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  buttonDisabled: {
    backgroundColor: '#9CA3AF',
    shadowOpacity: 0,
    elevation: 0,
  },
  buttonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
  forgotPasswordContainer: {
    alignItems: 'center',
    marginBottom: 16,
  },
  forgotPasswordText: {
    color: '#6B7280',
    fontSize: 14,
    textDecorationLine: 'underline',
  },
  linkText: {
    textAlign: 'center',
    color: '#8B5CF6',
    marginTop: 8,
    fontSize: 14,
  },
});
