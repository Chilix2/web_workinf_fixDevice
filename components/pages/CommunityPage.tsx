import React, { useState } from 'react';
import { View, ScrollView, StyleSheet, TouchableOpacity, Text, Modal, Dimensions, Image } from 'react-native';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Image as ExpoImage } from 'expo-image';
import CommunityHeader from '../ui/CommunityHeader';
import DailyChallenge from '../ui/DailyChallenge';
import RankingBoard from '../ui/RankingBoard';
import DCStore from '../../app/dcstore';
import DesignerDuelGame from '../ui/DesignerDuelGame';

import Basket from '../ui/Basket';
import { challenges, getUserById, hasActiveStory } from '../../constants/mockData';
import { activeTheme } from '../../constants/themes';
import { useBasket, BasketItem } from '../../hooks/useBasket';
import { Trophy, Crown, Zap, ArrowRight, Play, Star } from 'lucide-react-native';

const { width } = Dimensions.get('window');

export default function CommunityPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = React.useState('challenges');
  const [showDesignerDuel, setShowDesignerDuel] = useState(false);
  const [showInstructions, setShowInstructions] = useState(false);
  const [selectedMode, setSelectedMode] = useState<'free' | 'boost'>('free');
  const [showBasket, setShowBasket] = useState(false);
  
  const { itemCount } = useBasket();
  
  const handleChallengePress = (challenge) => {
    // In a real app, this would navigate to the challenge details
    console.log('Challenge pressed:', challenge.title);
  };

  const handleDesignerDuelComplete = (score: number, totalRounds: number) => {
    setShowDesignerDuel(false);
    // In a real app, this would award DC points
    console.log(`Game completed! Score: ${score}/${totalRounds}`);
  };

  const handleTabPress = (tab: string) => {
    setActiveTab(tab);
    // Keep navigation within the same screen to preserve bottom tab bar
  };

  const handleUserPress = (userId: string) => {
    const user = getUserById(userId);
    if (user && hasActiveStory(userId)) {
      // Navigate to story viewer if user has active stories
      router.push(`/story-viewer?userId=${userId}`);
    } else {
      // Navigate to profile if no stories
      router.push(`/(creator)/${userId}`);
    }
  };

  const handlePlayPress = () => {
    setShowInstructions(true);
  };

  const handlePlayFree = () => {
    setSelectedMode('free');
    setShowInstructions(true);
  };

  const handlePlayBoost = () => {
    setSelectedMode('boost');
    setShowInstructions(true);
  };

  const handleStartGame = () => {
    setShowInstructions(false);
    setShowDesignerDuel(true);
  };

  const handleBasketPress = () => {
    setShowBasket(true);
  };

  const handleBasketClose = () => {
    setShowBasket(false);
  };

  const handleCheckout = async (items: BasketItem[]): Promise<boolean> => {
    // In a real app, this would process the checkout
    console.log('Checkout items:', items);
    return true;
  };

  return (
    <View style={styles.container}>
      <CommunityHeader 
        activeTab={activeTab} 
        onTabPress={handleTabPress}
        onBasketPress={handleBasketPress}
        basketItemCount={itemCount}
      />
      
      {activeTab === 'dcstore' ? (
        <DCStore />
      ) : (
        <ScrollView showsVerticalScrollIndicator={false}>
          
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <View style={styles.sectionAccent} />
              <Text style={styles.sectionTitle}>Daily Challenge</Text>
              <View style={styles.sectionLine} />
            </View>
            {challenges[0] && (
              <DailyChallenge 
                challenge={challenges[0]} 
                onPress={handleChallengePress} 
              />
            )}
          </View>

          {/* Designer Duel Challenge Card */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <View style={styles.sectionAccent} />
              <Text style={styles.sectionTitle}>Designers Duel</Text>
              <View style={styles.sectionLine} />
            </View>
            
            {/* Designer Duel Card matching DailyChallenge structure */}
            <View style={styles.designerDuelContainer}>
              <TouchableOpacity 
                style={styles.designerDuelCard}
                onPress={handlePlayPress}
                activeOpacity={0.9}
              >
                <LinearGradient
                  colors={['#D6C1FF', '#6B3ACF']}
                  style={styles.designerDuelGradient}
                >
                  <View style={styles.designerDuelOverlay}>
                    <View style={styles.designerDuelContent}>
                      <View style={styles.designerDuelHeaderRow}>
                        <View style={styles.designerDuelBadge}>
                          <Text style={styles.designerDuelBadgeText}>Fashion Quiz</Text>
                        </View>
                        
                        <View style={styles.designerDuelInfo}>
                          <Crown size={14} color="#FFD700" />
                          <Text style={styles.designerDuelInfoText}>12 Rounds</Text>
                        </View>
                      </View>
                      
                      <View style={styles.designerDuelMainContent}>
                        <View style={styles.designerDuelImages}>
                          <ExpoImage
                            source={{ uri: 'https://images.unsplash.com/photo-1551028719-00167b16eac5?w=200&h=300&fit=crop' }}
                            style={[styles.designerDuelImage, styles.designerDuelImageLeft]}
                            contentFit="cover"
                          />
                          <ExpoImage
                            source={{ uri: 'https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?w=200&h=300&fit=crop' }}
                            style={[styles.designerDuelImage, styles.designerDuelImageRight]}
                            contentFit="cover"
                          />
                        </View>
                        
                        <Text style={styles.designerDuelTitle}>Designers Duel</Text>
                        <Text style={styles.designerDuelSubtitle}>Test your fashion knowledge and earn DC points</Text>
                        
                        <View style={styles.designerDuelStatsRow}>
                          <View style={styles.designerDuelRewardContainer}>
                            <Trophy size={16} color="#DA972E" />
                            <View style={styles.designerDuelDcBox}>
                              <View style={styles.designerDuelCharacterBox}>
                                <Text style={styles.designerDuelCharacterText}>5</Text>
                              </View>
                              <View style={styles.designerDuelCharacterBox}>
                                <Text style={styles.designerDuelCharacterText}>0</Text>
                              </View>
                              <View style={styles.designerDuelCharacterBox}>
                                <Text style={styles.designerDuelCharacterText}>DC</Text>
                              </View>
                            </View>
                          </View>
                          
                          <View style={styles.designerDuelParticipantsBadge}>
                            <Star size={14} color="white" />
                            <Text style={styles.designerDuelParticipantsText}>Daily</Text>
                          </View>
                        </View>
                      </View>
                    </View>
                  </View>
                </LinearGradient>
              </TouchableOpacity>

              {/* Play Buttons at bottom matching JOIN button structure */}
              <View style={styles.designerDuelButtonsContainer}>
                <TouchableOpacity 
                  style={styles.designerDuelPlayFreeButton}
                  onPress={handlePlayFree}
                  activeOpacity={0.8}
                >
                  <Play size={16} color="#DA972E" />
                  <Text style={styles.designerDuelPlayFreeText}>PLAY FOR FREE</Text>
                </TouchableOpacity>
                
                <TouchableOpacity 
                  style={styles.designerDuelBoostButton}
                  onPress={handlePlayBoost}
                  activeOpacity={0.8}
                >
                  <Zap size={16} color="#FFD700" />
                  <Text style={styles.designerDuelBoostText}>5X BOOST (€5)</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>

          {/* MOQ Categories section removed per design spec */}
          
          <View style={styles.section}>
            <RankingBoard onUserPress={handleUserPress} />
          </View>
          
          <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <View style={styles.sectionAccent} />
            <Text style={styles.sectionTitle}>Upcoming Challenges</Text>
            <View style={styles.sectionLine} />
          </View>
          {challenges.slice(1).map(challenge => (
            <DailyChallenge 
              key={challenge.id}
              challenge={challenge} 
              onPress={handleChallengePress} 
            />
          ))}
        </View>
        
              </ScrollView>
      )}

      {/* Instructions Modal */}
      <Modal
        visible={showInstructions}
        animationType="slide"
        presentationStyle="fullScreen"
      >
        <View style={styles.instructionsContainer}>
          <LinearGradient
            colors={['#D6C1FF', '#6B3ACF']}
            style={StyleSheet.absoluteFill}
          />
          
          <View style={styles.instructionsContent}>
            <View style={styles.instructionsHeader}>
              <TouchableOpacity
                onPress={() => setShowInstructions(false)}
                style={styles.closeButton}
              >
                <Text style={styles.closeButtonText}>✕</Text>
              </TouchableOpacity>
            </View>
            
            <View style={styles.instructionsCard}>
              <Trophy size={48} color="#DA972E" />
              <Text style={styles.instructionsTitle}>How to Play</Text>
              
              <View style={styles.instructionsSteps}>
                <View style={styles.step}>
                  <View style={styles.stepNumber}>
                    <Text style={styles.stepNumberText}>1</Text>
                  </View>
                  <Text style={styles.stepText}>
                    You'll see 12 rounds total: 8 design picks + 4 trivia questions (12s timer).
                  </Text>
                </View>
                
                <View style={styles.step}>
                  <View style={styles.stepNumber}>
                    <Text style={styles.stepNumberText}>2</Text>
                  </View>
                  <Text style={styles.stepText}>
                    Timer ring changes from green → red.
                  </Text>
                </View>
                
                <View style={styles.step}>
                  <View style={styles.stepNumber}>
                    <Text style={styles.stepNumberText}>3</Text>
                  </View>
                  <Text style={styles.stepText}>
                    Tap to pick a design; swipe left/right to browse options.
                  </Text>
                </View>
                
                <View style={styles.step}>
                  <View style={styles.stepNumber}>
                    <Text style={styles.stepNumberText}>4</Text>
                  </View>
                  <Text style={styles.stepText}>
                    Trivia: pick 1 of 4 answers before timer ends.
                  </Text>
                </View>
              </View>
              
              <TouchableOpacity
                style={styles.startGameButton}
                onPress={handleStartGame}
              >
                <Text style={styles.startGameButtonText}>Got it! Let's Play</Text>
                <ArrowRight size={20} color="white" />
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Designer Duel Game Modal */}
      <Modal
        visible={showDesignerDuel}
        animationType="slide"
        presentationStyle="fullScreen"
      >
        <DesignerDuelGame
          onClose={() => setShowDesignerDuel(false)}
          onComplete={handleDesignerDuelComplete}
          mode={selectedMode}
        />
      </Modal>

      {/* Basket Modal */}
      <Modal
        visible={showBasket}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={handleBasketClose}
      >
        <Basket
          userId="user1"
          dcBalance={1250}
          onCheckout={handleCheckout}
          onClose={handleBasketClose}
        />
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: activeTheme.colors.background,
  },
  section: {
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: activeTheme.colors.border,
  },
  sectionTitle: {
    marginLeft: 8,
    fontSize: 18,
    fontWeight: '600',
    color: activeTheme.colors.text,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
  },
  sectionAccent: {
    width: 16,
    height: 32,
    backgroundColor: activeTheme.colors.primary,
  },
  sectionLine: {
    flex: 1,
    height: 1,
    marginLeft: 8,
    backgroundColor: `${activeTheme.colors.primary}50`,
  },
  // Designer Duel Challenge Card Styles (matching DailyChallenge structure)
  designerDuelContainer: {
    marginVertical: 10,
    borderRadius: 16,
    overflow: 'hidden',
  },
  designerDuelCard: {
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    overflow: 'hidden',
    height: 220,
  },
  designerDuelGradient: {
    width: '100%',
    height: '100%',
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
  },
  designerDuelOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    padding: 15,
    justifyContent: 'flex-end',
  },
  designerDuelContent: {
    flex: 1,
    justifyContent: 'space-between',
  },
  designerDuelHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  designerDuelBadge: {
    backgroundColor: activeTheme.colors.primary,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
  },
  designerDuelBadgeText: {
    color: 'white',
    fontWeight: '600',
    fontSize: 12,
  },
  designerDuelInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
    gap: 5,
  },
  designerDuelInfoText: {
    color: 'white',
    fontSize: 12,
  },
  designerDuelMainContent: {
    alignItems: 'center',
    marginTop: 'auto',
  },
  designerDuelImages: {
    flexDirection: 'row',
    marginBottom: 12,
    gap: 8,
  },
  designerDuelImage: {
    width: 50,
    height: 75,
    borderRadius: 8,
  },
  designerDuelImageLeft: {
    transform: [{ rotate: '-5deg' }],
  },
  designerDuelImageRight: {
    transform: [{ rotate: '5deg' }],
  },
  designerDuelTitle: {
    color: 'white',
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 5,
    textAlign: 'center',
    textShadowColor: 'rgba(0, 0, 0, 0.75)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  designerDuelSubtitle: {
    color: 'rgba(255, 255, 255, 0.8)',
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 10,
  },
  designerDuelStatsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
  },
  designerDuelRewardContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    flex: 1,
  },
  designerDuelDcBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  designerDuelCharacterBox: {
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
  designerDuelCharacterText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '900',
    textAlign: 'center',
    lineHeight: 18,
    includeFontPadding: false,
    textAlignVertical: 'center',
  },
  designerDuelParticipantsBadge: {
    backgroundColor: activeTheme.colors.success,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  designerDuelParticipantsText: {
    color: 'white',
    fontWeight: '600',
    fontSize: 12,
  },
  // Designer Duel Buttons Container (matching JOIN button structure)
  designerDuelButtonsContainer: {
    flexDirection: 'row',
    borderBottomLeftRadius: 16,
    borderBottomRightRadius: 16,
    overflow: 'hidden',
  },
  designerDuelPlayFreeButton: {
    flex: 1,
    backgroundColor: 'rgba(218, 151, 46, 0.1)',
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 8,
    borderRightWidth: 0.5,
    borderRightColor: 'rgba(218, 151, 46, 0.3)',
  },
  designerDuelPlayFreeText: {
    color: '#DA972E',
    fontSize: 14,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  designerDuelBoostButton: {
    flex: 1,
    backgroundColor: 'rgba(255, 215, 0, 0.1)',
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 8,
    borderLeftWidth: 0.5,
    borderLeftColor: 'rgba(255, 215, 0, 0.3)',
  },
  designerDuelBoostText: {
    color: '#FFD700',
    fontSize: 14,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  // Instructions Modal Styles
  instructionsContainer: {
    flex: 1,
  },
  instructionsContent: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  instructionsHeader: {
    position: 'absolute',
    top: 60,
    right: 24,
    zIndex: 1,
  },
  closeButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeButtonText: {
    fontSize: 20,
    color: 'white',
    fontWeight: 'bold',
  },
  instructionsCard: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
  },
  instructionsTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1f2937',
    marginTop: 16,
    marginBottom: 24,
  },
  instructionsSteps: {
    width: '100%',
    gap: 16,
    marginBottom: 32,
  },
  step: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  stepNumber: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#6B3ACF',
    justifyContent: 'center',
    alignItems: 'center',
    flexShrink: 0,
  },
  stepNumberText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: 'white',
  },
  stepText: {
    fontSize: 16,
    color: '#374151',
    lineHeight: 22,
    flex: 1,
  },
  startGameButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#6B3ACF',
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 12,
    gap: 8,
  },
  startGameButtonText: {
    fontSize: 18,
    fontWeight: '600',
    color: 'white',
  },
});