import React, { useState } from 'react';
import { View, Text, TouchableOpacity, Image, StyleSheet, Dimensions, Alert, Platform } from 'react-native';
import { Clock, Trophy, Users } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { LinearGradient } from 'expo-linear-gradient';
import { Challenge } from '../../constants/mockData';
import { activeTheme } from '../../constants/themes';
import { formatSocialNumber } from '../../utils/formatters';

type DailyChallengeProps = {
  challenge: Challenge;
  onPress: (challenge: Challenge) => void;
};

const { width } = Dimensions.get('window');

const DailyChallenge: React.FC<DailyChallengeProps> = ({ challenge, onPress }) => {
  const router = useRouter();
  const [isJoining, setIsJoining] = useState(false);
  
  // Calculate time remaining for deadline
  const deadline = new Date(challenge.deadline);
  const now = new Date();
  const timeDiff = deadline.getTime() - now.getTime();
  const hoursLeft = Math.max(0, Math.floor(timeDiff / (1000 * 60 * 60)));
  const minutesLeft = Math.max(0, Math.floor((timeDiff % (1000 * 60 * 60)) / (1000 * 60)));
  
  // Calculate percentage for countdown bar (24hrs = 100%)
  const totalHours = 24;
  const percentageLeft = Math.min(100, Math.max(0, (hoursLeft / totalHours) * 100));
  
  // Get gradient colors based on time remaining
  const getCountdownColors = () => {
    if (percentageLeft > 50) {
      return ['#4CAF50', '#8BC34A']; // Green
    } else if (percentageLeft > 25) {
      return ['#FF9800', '#FFC107']; // Orange
    } else if (percentageLeft > 12.5) {
      return ['#FF5722', '#FF7043']; // Light Red
    } else {
      return ['#D32F2F', '#F44336']; // Dark Red
    }
  };

  // Get appropriate background image based on challenge title
  const getChallengeImage = (title: string) => {
    const lowerTitle = title.toLowerCase();
    if (lowerTitle.includes('workfit') || lowerTitle.includes('coworker')) {
      return 'https://images.unsplash.com/photo-1595476147510-1a9b33600fc8?q=80&w=1169&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D';
    } else if (lowerTitle.includes('monochrome')) {
      return 'https://images.pexels.com/photos/2466756/pexels-photo-2466756.jpeg';
    } else if (lowerTitle.includes('street') || lowerTitle.includes('urban')) {
      return 'https://images.pexels.com/photos/2850487/pexels-photo-2850487.jpeg';
    } else if (lowerTitle.includes('vintage')) {
      return 'https://images.pexels.com/photos/2783873/pexels-photo-2783873.jpeg';
    } else {
      return challenge.imageUrl; // Fallback to original
    }
  };

  // Extract DC points from reward text
  const extractFirstPlaceDC = (rewardText: string): string => {
    const match = rewardText.match(/(\d+K?\s*DC)/i);
    return match ? match[1].replace(/\s/g, '') : '50KDC';
  };

  const dcText = extractFirstPlaceDC(challenge.reward);

  // Render DC boxes with 2px spacing
  const renderDCBoxes = () => {
    const parts = [];
    const text = dcText;
    
    for (let i = 0; i < text.length; i++) {
      const char = text[i];
      
      if (i === text.length - 2 && text.substring(i) === 'DC') {
        // Combine D and C in one box for better visual consistency
        parts.push(
          <View key={`dc-${i}`} style={styles.characterBox}>
            <Text style={styles.characterText}>DC</Text>
          </View>
        );
        break; // Skip the next character since we handled both D and C
      } else {
        // Individual character box
        parts.push(
          <View key={`char-${i}`} style={styles.characterBox}>
            <Text style={styles.characterText}>{char}</Text>
          </View>
        );
      }
    }
    
    return parts;
  };

  const handleJoinChallenge = async () => {
    if (isJoining) return;
    
    setIsJoining(true);
    
    try {
      // Request camera permissions
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      
      if (status !== 'granted') {
        Alert.alert(
          'Camera Permission Required',
          'We need camera access to let you join challenges by taking photos.',
          [{ text: 'OK' }]
        );
        return;
      }

      // Launch camera
      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.All,
        allowsEditing: true,
        aspect: [9, 16],
        quality: 0.8,
        videoMaxDuration: 30,
      });

      if (!result.canceled && result.assets[0]) {
        const asset = result.assets[0];
        // Navigate to story preview with challenge context
        router.push({
          pathname: '/story-preview',
          params: {
            mediaUri: asset.uri,
            mediaType: asset.type || 'image',
            width: asset.width,
            height: asset.height,
            duration: asset.duration || 0,
            challengeId: challenge.id,
            challengeTitle: challenge.title,
          },
        });
      }
    } catch (error) {
      console.error('Error joining challenge:', error);
      Alert.alert('Error', 'Failed to open camera. Please try again.');
    } finally {
      setIsJoining(false);
    }
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity 
        style={styles.challengeCard}
        onPress={() => onPress(challenge)}
        activeOpacity={0.9}
      >
        <Image source={{ uri: getChallengeImage(challenge.title) }} style={styles.image} />
        
        <View style={styles.overlay}>
          <View style={styles.content}>
            <View style={styles.headerRow}>
              <View style={styles.dailyBadge}>
                <Text style={styles.badgeText}>Daily Challenge</Text>
              </View>
              
              <View style={styles.timeRemaining}>
                <Clock size={14} color="white" />
                <Text style={styles.timeText}>
                  {hoursLeft} HRS {minutesLeft} MINS left
                </Text>
                {/* Countdown Progress Bar */}
                <View style={styles.countdownBar}>
                  <LinearGradient
                    colors={getCountdownColors()}
                    start={{ x: 1, y: 0 }}
                    end={{ x: 0, y: 0 }}
                    style={[styles.countdownFill, { width: `${percentageLeft}%` }]}
                  />
                </View>
              </View>
            </View>
            
            <View style={styles.challengeInfo}>
              <Text style={styles.title} numberOfLines={1}>{challenge.title}</Text>
              
              <View style={styles.statsRow}>
                <View style={styles.rewardContainer}>
                  <Trophy size={16} color="white" />
                  <View style={styles.dcBox}>
                    {renderDCBoxes()}
                  </View>
                </View>
                
                <View style={styles.participantsBadge}>
                  <Users size={14} color="white" />
                  <Text style={styles.participantsTextBadge}>
                    {formatSocialNumber(challenge.participants)}
                  </Text>
                </View>
              </View>
            </View>
          </View>
        </View>
      </TouchableOpacity>

      {/* JOIN Button */}
      <TouchableOpacity 
        style={[styles.joinButton, isJoining && styles.joinButtonDisabled]}
        onPress={handleJoinChallenge}
        disabled={isJoining}
        activeOpacity={0.8}
      >
        <Text style={styles.joinButtonText}>
          {isJoining ? 'Opening Camera...' : 'JOIN'}
        </Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: 10,
    borderRadius: 16,
    overflow: 'hidden',
  },
  challengeCard: {
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    overflow: 'hidden',
    height: 220,
  },
  image: {
    width: '100%',
    height: '100%',
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    padding: 15,
    justifyContent: 'flex-end',
  },
  content: {
    flex: 1,
    justifyContent: 'space-between',
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  dailyBadge: {
    backgroundColor: activeTheme.colors.primary,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
  },
  badgeText: {
    color: 'white',
    fontWeight: '600',
    fontSize: 12,
  },
  timeRemaining: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
    position: 'relative',
    overflow: 'hidden',
  },
  timeText: {
    color: 'white',
    marginLeft: 5,
    fontSize: 12,
    zIndex: 2,
  },
  countdownBar: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    width: '100%',
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 20,
    overflow: 'hidden',
  },
  countdownFill: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    borderRadius: 20,
  },
  challengeInfo: {
    marginTop: 'auto',
  },
  title: {
    color: 'white',
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 5,
    textAlign: 'center',
    textShadowColor: 'rgba(0, 0, 0, 0.75)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  rewardContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    flex: 1,
    flexWrap: 'wrap',
  },
  // DC points container with 2px gap between boxes
  dcBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2, // 2px spacing between DC boxes
  },
  // Individual character boxes - smaller dimensions for daily challenge
  characterBox: {
    backgroundColor: '#DA972E',
    borderRadius: 3,
    alignItems: 'center',
    justifyContent: 'center',
    width: 18,
    height: 18,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    elevation: 2,
  },
  characterText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '900',
    textAlign: 'center',
    lineHeight: 18,
    includeFontPadding: false,
    textAlignVertical: 'center',
  },
  participantsBadge: {
    backgroundColor: activeTheme.colors.success,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  participantsTextBadge: {
    color: 'white',
    fontWeight: '600',
    fontSize: 12,
  },
  joinButton: {
    backgroundColor: activeTheme.colors.primary,
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
    borderBottomLeftRadius: 16,
    borderBottomRightRadius: 16,
  },
  joinButtonDisabled: {
    backgroundColor: activeTheme.colors.border,
    opacity: 0.6,
  },
  joinButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
});

export default DailyChallenge;