import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  Modal,
  Animated,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { X, ArrowRight, ArrowLeft } from 'lucide-react-native';
import { activeTheme } from '../../constants/themes';

const { width, height } = Dimensions.get('window');

interface TourStep {
  id: string;
  title: string;
  description: string;
  targetId?: string;
  position?: 'top' | 'bottom' | 'left' | 'right';
}

interface TourTooltipProps {
  visible: boolean;
  steps: TourStep[];
  onComplete: () => void;
  onSkip: () => void;
}

export default function TourTooltip({ visible, steps, onComplete, onSkip }: TourTooltipProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const [fadeAnim] = useState(new Animated.Value(0));

  useEffect(() => {
    if (visible) {
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }).start();
    } else {
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }).start();
    }
  }, [visible]);

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      onComplete();
    }
  };

  const handlePrevious = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleSkip = () => {
    onSkip();
  };

  if (!visible) return null;

  const currentStepData = steps[currentStep];

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
    >
      <Animated.View style={[styles.overlay, { opacity: fadeAnim }]}>
        <LinearGradient
          colors={['rgba(0, 0, 0, 0.7)', 'rgba(0, 0, 0, 0.5)']}
          style={StyleSheet.absoluteFill}
        />
        
        {/* Tooltip */}
        <View style={styles.tooltipContainer}>
          <View style={styles.tooltip}>
            <View style={styles.tooltipHeader}>
              <Text style={styles.tooltipTitle}>{currentStepData.title}</Text>
              <TouchableOpacity onPress={handleSkip} style={styles.skipButton}>
                <X size={16} color={activeTheme.colors.subtext} />
              </TouchableOpacity>
            </View>
            
            <Text style={styles.tooltipDescription}>
              {currentStepData.description}
            </Text>
            
            <View style={styles.tooltipFooter}>
              <View style={styles.stepIndicator}>
                {steps.map((_, index) => (
                  <View
                    key={index}
                    style={[
                      styles.stepDot,
                      index === currentStep && styles.stepDotActive
                    ]}
                  />
                ))}
              </View>
              
              <View style={styles.navigationButtons}>
                {currentStep > 0 && (
                  <TouchableOpacity
                    onPress={handlePrevious}
                    style={styles.navButton}
                  >
                    <ArrowLeft size={16} color={activeTheme.colors.primary} />
                  </TouchableOpacity>
                )}
                
                <TouchableOpacity
                  onPress={handleNext}
                  style={styles.nextButton}
                >
                  <Text style={styles.nextButtonText}>
                    {currentStep === steps.length - 1 ? 'Finish' : 'Next'}
                  </Text>
                  <ArrowRight size={16} color="white" />
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </View>
      </Animated.View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  tooltipContainer: {
    position: 'absolute',
    bottom: 100,
    left: 20,
    right: 20,
  },
  tooltip: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 20,
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
  },
  tooltipHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  tooltipTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: activeTheme.colors.text,
    flex: 1,
  },
  skipButton: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: activeTheme.colors.border,
    justifyContent: 'center',
    alignItems: 'center',
  },
  tooltipDescription: {
    fontSize: 16,
    color: activeTheme.colors.subtext,
    lineHeight: 22,
    marginBottom: 20,
  },
  tooltipFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  stepIndicator: {
    flexDirection: 'row',
    gap: 8,
  },
  stepDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: activeTheme.colors.border,
  },
  stepDotActive: {
    backgroundColor: activeTheme.colors.primary,
  },
  navigationButtons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  navButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: activeTheme.colors.border,
    justifyContent: 'center',
    alignItems: 'center',
  },
  nextButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: activeTheme.colors.primary,
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    gap: 4,
  },
  nextButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: 'white',
  },
});

// Predefined tour steps
export const communityTourSteps: TourStep[] = [
  {
    id: 'welcome',
    title: 'Welcome to Designers Duel!',
    description: 'Test your fashion knowledge and earn DC points in this exciting game.',
  },
  {
    id: 'play-button',
    title: 'Start Playing',
    description: 'Tap the Play button to begin your fashion journey.',
  },
  {
    id: 'boost-mode',
    title: 'Boost Your Rewards',
    description: 'Get 5x more DC points with our premium boost mode.',
  },
];

export const gameTourSteps: TourStep[] = [
  {
    id: 'clothing-rounds',
    title: 'Choose Your Style',
    description: 'Swipe left/right to browse designs, then tap to select your favorite.',
  },
  {
    id: 'trivia-rounds',
    title: 'Test Your Knowledge',
    description: 'Answer fashion trivia questions before the timer runs out.',
  },
  {
    id: 'timer',
    title: 'Watch the Timer',
    description: 'The timer changes from green to red as time runs out.',
  },
];

export const searchTourSteps: TourStep[] = [
  {
    id: 'discover',
    title: 'Discover Fashion',
    description: 'Browse trending fashion posts and discover new styles.',
  },
  {
    id: 'categories',
    title: 'Shop by Category',
    description: 'Find items by lifecycle status: Almost Finished, Buy Now, Last Call.',
  },
  {
    id: 'activity',
    title: 'Your Activity',
    description: 'Track your pre-orders, upvotes, and favorite items.',
  },
];
