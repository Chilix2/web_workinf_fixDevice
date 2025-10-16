import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  Alert,
  Image,
  ScrollView,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Image as ExpoImage } from 'expo-image';
import { GestureDetector, Gesture } from 'react-native-gesture-handler';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  runOnJS,
  interpolate,
  Extrapolate,
} from 'react-native-reanimated';
import { 
  Heart, 
  Star, 
  Clock, 
  Trophy, 
  ChevronLeft, 
  ChevronRight,
  Play,
  Crown,
  Zap
} from 'lucide-react-native';
import { activeTheme } from '../../constants/themes';

const { width, height } = Dimensions.get('window');

interface ClothingItem {
  id: string;
  name: string;
  imageUrl: string;
  designer: string;
  style: string;
}

interface TriviaQuestion {
  id: string;
  question: string;
  options: string[];
  correctAnswer: number;
  category: string;
}

interface DesignerDuelGameProps {
  onClose: () => void;
  onComplete: (score: number, totalRounds: number) => void;
  mode?: 'free' | 'boost';
}

// Mock clothing items for the game
const MOCK_CLOTHING_ITEMS: ClothingItem[][] = [
  [
    { id: '1', name: 'Futuristic Jacket', imageUrl: 'https://images.unsplash.com/photo-1551028719-00167b16eac5?w=400&h=600&fit=crop', designer: 'CyberStyle', style: 'Futuristic' },
    { id: '2', name: 'Minimalist Dress', imageUrl: 'https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?w=400&h=600&fit=crop', designer: 'CleanLines', style: 'Minimalist' },
    { id: '3', name: 'Rock Band Tee', imageUrl: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=400&h=600&fit=crop', designer: 'RockStar', style: 'Rock' },
  ],
  [
    { id: '4', name: 'Vintage Blazer', imageUrl: 'https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?w=400&h=600&fit=crop', designer: 'RetroChic', style: 'Vintage' },
    { id: '5', name: 'Athleisure Set', imageUrl: 'https://images.unsplash.com/photo-1544966503-7cc5ac882d5f?w=400&h=600&fit=crop', designer: 'SportLuxe', style: 'Athleisure' },
    { id: '6', name: 'Bohemian Maxi', imageUrl: 'https://images.unsplash.com/photo-1445205170230-053b83016050?w=400&h=600&fit=crop', designer: 'BohoVibe', style: 'Bohemian' },
  ],
  [
    { id: '7', name: 'Formal Suit', imageUrl: 'https://images.unsplash.com/photo-1593030761757-71cae45d48e7?w=400&h=600&fit=crop', designer: 'ElegantForm', style: 'Formal' },
    { id: '8', name: 'Streetwear Hoodie', imageUrl: 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=400&h=600&fit=crop', designer: 'UrbanEdge', style: 'Streetwear' },
    { id: '9', name: 'Artistic Print', imageUrl: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=400&h=600&fit=crop', designer: 'ArtFashion', style: 'Artistic' },
  ],
  [
    { id: '10', name: 'Luxury Coat', imageUrl: 'https://images.unsplash.com/photo-1544966503-7cc5ac882d5f?w=400&h=600&fit=crop', designer: 'LuxuryBrand', style: 'Luxury' },
    { id: '11', name: 'Casual Denim', imageUrl: 'https://images.unsplash.com/photo-1542272604-787c3835535d?w=400&h=600&fit=crop', designer: 'DenimLife', style: 'Casual' },
    { id: '12', name: 'Elegant Gown', imageUrl: 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=400&h=600&fit=crop', designer: 'ElegantGowns', style: 'Elegant' },
  ],
  [
    { id: '13', name: 'Tech Wear', imageUrl: 'https://images.unsplash.com/photo-1551028719-00167b16eac5?w=400&h=600&fit=crop', designer: 'TechFashion', style: 'Tech' },
    { id: '14', name: 'Classic Blouse', imageUrl: 'https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?w=400&h=600&fit=crop', designer: 'ClassicStyle', style: 'Classic' },
    { id: '15', name: 'Bold Statement', imageUrl: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=400&h=600&fit=crop', designer: 'BoldFashion', style: 'Bold' },
  ],
  [
    { id: '16', name: 'Sustainable Fashion', imageUrl: 'https://images.unsplash.com/photo-1445205170230-053b83016050?w=400&h=600&fit=crop', designer: 'EcoStyle', style: 'Sustainable' },
    { id: '17', name: 'Modern Minimal', imageUrl: 'https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?w=400&h=600&fit=crop', designer: 'ModernMin', style: 'Modern' },
    { id: '18', name: 'Creative Design', imageUrl: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=400&h=600&fit=crop', designer: 'CreativeFash', style: 'Creative' },
  ],
  [
    { id: '19', name: 'High Fashion', imageUrl: 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=400&h=600&fit=crop', designer: 'HighFashion', style: 'High' },
    { id: '20', name: 'Street Style', imageUrl: 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=400&h=600&fit=crop', designer: 'StreetStyle', style: 'Street' },
    { id: '21', name: 'Avant Garde', imageUrl: 'https://images.unsplash.com/photo-1551028719-00167b16eac5?w=400&h=600&fit=crop', designer: 'AvantGarde', style: 'Avant' },
  ],
  [
    { id: '22', name: 'Timeless Classic', imageUrl: 'https://images.unsplash.com/photo-1593030761757-71cae45d48e7?w=400&h=600&fit=crop', designer: 'Timeless', style: 'Timeless' },
    { id: '23', name: 'Trendy Piece', imageUrl: 'https://images.unsplash.com/photo-1544966503-7cc5ac882d5f?w=400&h=600&fit=crop', designer: 'Trendy', style: 'Trendy' },
    { id: '24', name: 'Unique Design', imageUrl: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=400&h=600&fit=crop', designer: 'Unique', style: 'Unique' },
  ],
];

// Mock trivia questions
const MOCK_TRIVIA_QUESTIONS: TriviaQuestion[] = [
  {
    id: '1',
    question: 'Which fashion house was founded by Coco Chanel?',
    options: ['Chanel', 'Dior', 'Balenciaga', 'Givenchy'],
    correctAnswer: 0,
    category: 'Fashion History'
  },
  {
    id: '2',
    question: 'What year was the first Paris Fashion Week held?',
    options: ['1943', '1973', '1985', '1991'],
    correctAnswer: 0,
    category: 'Fashion Events'
  },
  {
    id: '3',
    question: 'Which fabric is known as the "king of fabrics"?',
    options: ['Silk', 'Cotton', 'Wool', 'Linen'],
    correctAnswer: 0,
    category: 'Fabric Knowledge'
  },
  {
    id: '4',
    question: 'Who designed the iconic "Little Black Dress"?',
    options: ['Christian Dior', 'Coco Chanel', 'Yves Saint Laurent', 'Hubert de Givenchy'],
    correctAnswer: 1,
    category: 'Fashion Icons'
  },
];

export default function DesignerDuelGame({ onClose, onComplete, mode = 'free' }: DesignerDuelGameProps) {
  const [gameState, setGameState] = useState<'intro' | 'playing' | 'complete'>('intro');
  const [currentRound, setCurrentRound] = useState(0);
  const [currentClothingIndex, setCurrentClothingIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [selectedClothing, setSelectedClothing] = useState<string[]>([]);
  const [triviaAnswers, setTriviaAnswers] = useState<number[]>([]);
  const [showTouring, setShowTouring] = useState(false);
  const [hasSeenTouring, setHasSeenTouring] = useState(false);
  const [timeLeft, setTimeLeft] = useState(12);
  const [isTriviaRound, setIsTriviaRound] = useState(false);
  const [boostActive, setBoostActive] = useState(mode === 'boost');

  // Animation values
  const translateX = useSharedValue(0);
  const scale = useSharedValue(1);
  const timerScale = useSharedValue(1);

  const totalRounds = 12;
  const clothingRounds = 8;
  const triviaRounds = 4;
  const boostMultiplier = boostActive ? 5 : 1;

  useEffect(() => {
    if (gameState === 'playing' && isTriviaRound) {
      const timer = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            // Time's up - auto-answer with random choice
            const randomAnswer = Math.floor(Math.random() * 4);
            handleTriviaAnswer(randomAnswer);
            return 12;
          }
          return prev - 1;
        });
      }, 1000);

      return () => clearInterval(timer);
    }
  }, [gameState, isTriviaRound]);

  useEffect(() => {
    if (currentRound >= clothingRounds) {
      setIsTriviaRound(true);
    }
  }, [currentRound]);

  useEffect(() => {
    if (!hasSeenTouring) {
      setShowTouring(true);
      setTimeout(() => {
        setShowTouring(false);
        setHasSeenTouring(true);
      }, 4000);
    }
  }, []);

  const startGame = () => {
    setGameState('playing');
    setCurrentRound(0);
    setScore(0);
    setSelectedClothing([]);
    setTriviaAnswers([]);
    setTimeLeft(12);
    setIsTriviaRound(false);
  };

  const handleClothingSelection = (clothingId: string) => {
    setSelectedClothing(prev => [...prev, clothingId]);
    
    // Animate selection
    scale.value = withSpring(1.1, {}, () => {
      'worklet';
      scale.value = withSpring(1);
    });

    // Move to next round
    if (currentRound < clothingRounds - 1) {
      setCurrentRound(prev => prev + 1);
      setCurrentClothingIndex(0);
    } else {
      // Start trivia rounds
      setIsTriviaRound(true);
      setCurrentRound(clothingRounds);
    }
  };

  const handleTriviaAnswer = (answerIndex: number) => {
    const currentQuestion = MOCK_TRIVIA_QUESTIONS[currentRound - clothingRounds];
    const isCorrect = answerIndex === currentQuestion.correctAnswer;
    
    if (isCorrect) {
      const pointsEarned = 1 * boostMultiplier;
      setScore(prev => prev + pointsEarned);
      // Animate correct answer
      timerScale.value = withSpring(1.2, {}, () => {
        'worklet';
        timerScale.value = withSpring(1);
      });
    }

    setTriviaAnswers(prev => [...prev, answerIndex]);

    // Move to next round
    if (currentRound < totalRounds - 1) {
      setCurrentRound(prev => prev + 1);
      setTimeLeft(12);
    } else {
      // Game complete
      setGameState('complete');
      const finalScore = score + (isCorrect ? 1 * boostMultiplier : 0);
      onComplete(finalScore, totalRounds);
    }
  };

  const handleSwipe = (direction: 'left' | 'right') => {
    if (isTriviaRound) return;

    const currentClothingSet = MOCK_CLOTHING_ITEMS[currentRound];
    let newIndex = currentClothingIndex;

    if (direction === 'left') {
      newIndex = Math.max(0, currentClothingIndex - 1);
    } else {
      newIndex = Math.min(currentClothingSet.length - 1, currentClothingIndex + 1);
    }

    if (newIndex !== currentClothingIndex) {
      setCurrentClothingIndex(newIndex);
      
      // Animate swipe
      translateX.value = withSpring(direction === 'left' ? -20 : 20, {}, () => {
        'worklet';
        translateX.value = withSpring(0);
      });
    }
  };

  const getCurrentClothing = () => {
    if (isTriviaRound) return null;
    return MOCK_CLOTHING_ITEMS[currentRound]?.[currentClothingIndex];
  };

  const getCurrentTriviaQuestion = () => {
    if (!isTriviaRound) return null;
    return MOCK_TRIVIA_QUESTIONS[currentRound - clothingRounds];
  };

  const getProgressPercentage = () => {
    return (currentRound / totalRounds) * 100;
  };

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: translateX.value },
      { scale: scale.value },
    ],
  }));

  const timerStyle = useAnimatedStyle(() => ({
    transform: [{ scale: timerScale.value }],
  }));

  if (gameState === 'intro') {
    return (
      <View style={styles.container}>
        <LinearGradient
          colors={['#D6C1FF', '#6B3ACF']}
          style={StyleSheet.absoluteFill}
        />
        
        <View style={styles.introContent}>
          <View style={styles.logoContainer}>
            <Trophy size={80} color="white" />
            <Text style={styles.gameTitle}>Designer Duel</Text>
            <Text style={styles.gameSubtitle}>Test your fashion knowledge!</Text>
          </View>

          <View style={styles.gameInfo}>
            <Text style={styles.infoText}>• 8 rounds of clothing selection</Text>
            <Text style={styles.infoText}>• 4 rounds of fashion trivia</Text>
            <Text style={styles.infoText}>• 12-second timer for trivia</Text>
            <Text style={styles.infoText}>• Earn DC points for correct answers</Text>
          </View>

          <View style={styles.buttonContainer}>
            {/* Play Icon and Text */}
            <View style={styles.playIconContainer}>
              <Play size={32} color="#DA972E" />
              <Text style={styles.playText}>PLAY</Text>
            </View>
            
            {/* Split Button Layout */}
            <View style={styles.splitButtonContainer}>
              <TouchableOpacity style={styles.playForFreeButton} onPress={startGame}>
                <Text style={styles.playForFreeText}>
                  Play for Free
                </Text>
              </TouchableOpacity>
              
              <TouchableOpacity style={styles.boostButton} onPress={startGame}>
                <Text style={styles.boostButtonText}>
                  {boostActive ? '5x Boost' : 'Premium'}
                </Text>
              </TouchableOpacity>
            </View>
            
            {boostActive && (
              <View style={styles.boostInfo}>
                <Zap size={16} color="#FFD700" />
                <Text style={styles.boostInfoText}>5x DC points for 30 days</Text>
              </View>
            )}
          </View>
        </View>
      </View>
    );
  }

  if (gameState === 'complete') {
    const finalScore = score;
    const percentage = (finalScore / totalRounds) * 100;
    
    return (
      <View style={styles.container}>
        <LinearGradient
          colors={['#D6C1FF', '#6B3ACF']}
          style={StyleSheet.absoluteFill}
        />
        
        <View style={styles.completeContent}>
          <View style={styles.resultContainer}>
            <Trophy size={80} color={percentage >= 80 ? '#FFD700' : '#C0C0C0'} />
            <Text style={styles.resultTitle}>Game Complete!</Text>
            <Text style={styles.resultScore}>
              {finalScore}/{totalRounds} ({percentage.toFixed(0)}%)
            </Text>
            {boostActive && (
              <Text style={styles.boostResultText}>
                +{boostMultiplier}x DC points earned!
              </Text>
            )}
            <Text style={styles.resultMessage}>
              {percentage >= 80 ? 'Excellent! You\'re a fashion expert!' :
               percentage >= 60 ? 'Good job! You know your fashion!' :
               'Keep practicing to improve your fashion knowledge!'}
            </Text>
          </View>

          <TouchableOpacity style={styles.playAgainButton} onPress={startGame}>
            <Text style={styles.playAgainButtonText}>Play Again</Text>
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.closeButton} onPress={onClose}>
            <Text style={styles.closeButtonText}>Close</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={['#D6C1FF', '#6B3ACF']}
        style={StyleSheet.absoluteFill}
      />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={onClose} style={styles.closeButton}>
          <ChevronLeft size={24} color="white" />
        </TouchableOpacity>
        
        <View style={styles.progressContainer}>
          <View style={styles.progressBar}>
            <View style={[styles.progressFill, { width: `${getProgressPercentage()}%` }]} />
          </View>
          <Text style={styles.progressText}>
            Round {currentRound + 1}/{totalRounds}
          </Text>
        </View>

        <View style={styles.scoreContainer}>
          <Star size={20} color="#FFD700" />
          <Text style={styles.scoreText}>{score}</Text>
        </View>
      </View>

      {/* Game Content */}
      <View style={styles.gameContent}>
        {isTriviaRound ? (
          // Trivia Round
          <View style={styles.triviaContainer}>
            <Text style={styles.roundType}>Trivia Round</Text>
            
            <Animated.View style={[styles.timerContainer, timerStyle]}>
              <Clock size={24} color={timeLeft <= 3 ? '#ef4444' : 'white'} />
              <Text style={[styles.timerText, timeLeft <= 3 && styles.timerTextUrgent]}>
                {timeLeft}s
              </Text>
            </Animated.View>

            <Text style={styles.questionText}>
              {getCurrentTriviaQuestion()?.question}
            </Text>

            <View style={styles.optionsContainer}>
              {getCurrentTriviaQuestion()?.options.map((option, index) => (
                <TouchableOpacity
                  key={index}
                  style={styles.optionButton}
                  onPress={() => handleTriviaAnswer(index)}
                >
                  <Text style={styles.optionText}>{option}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        ) : (
          // Clothing Selection Round
          <View style={styles.clothingContainer}>
            <Text style={styles.roundType}>Choose Your Favorite</Text>
            
            <GestureDetector
              gesture={Gesture.Pan()
                .onEnd((event) => {
                  'worklet';
                  if (Math.abs(event.velocityX) > 500) {
                    if (event.velocityX > 0) {
                      runOnJS(handleSwipe)('left');
                    } else {
                      runOnJS(handleSwipe)('right');
                    }
                  }
                })}
            >
              <Animated.View style={[styles.clothingCard, animatedStyle]}>
                <ExpoImage
                  source={{ uri: getCurrentClothing()?.imageUrl }}
                  style={styles.clothingImage}
                  contentFit="cover"
                />
                
                <View style={styles.clothingInfo}>
                  <Text style={styles.clothingName}>
                    {getCurrentClothing()?.name}
                  </Text>
                  <Text style={styles.designerName}>
                    by {getCurrentClothing()?.designer}
                  </Text>
                  <Text style={styles.styleName}>
                    {getCurrentClothing()?.style} Style
                  </Text>
                </View>
              </Animated.View>
            </GestureDetector>

            <View style={styles.clothingNavigation}>
              <TouchableOpacity
                style={[styles.navButton, currentClothingIndex === 0 && styles.navButtonDisabled]}
                onPress={() => handleSwipe('left')}
                disabled={currentClothingIndex === 0}
              >
                <ChevronLeft size={24} color={currentClothingIndex === 0 ? '#6b7280' : 'white'} />
              </TouchableOpacity>
              
              <Text style={styles.clothingCounter}>
                {currentClothingIndex + 1}/{MOCK_CLOTHING_ITEMS[currentRound]?.length}
              </Text>
              
              <TouchableOpacity
                style={[styles.navButton, currentClothingIndex === (MOCK_CLOTHING_ITEMS[currentRound]?.length || 1) - 1 && styles.navButtonDisabled]}
                onPress={() => handleSwipe('right')}
                disabled={currentClothingIndex === (MOCK_CLOTHING_ITEMS[currentRound]?.length || 1) - 1}
              >
                <ChevronRight size={24} color={currentClothingIndex === (MOCK_CLOTHING_ITEMS[currentRound]?.length || 1) - 1 ? '#6b7280' : 'white'} />
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              style={styles.selectButton}
              onPress={() => handleClothingSelection(getCurrentClothing()?.id || '')}
            >
              <Heart size={24} color="white" />
              <Text style={styles.selectButtonText}>Select This Design</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>

      {/* Touring Tooltips */}
      {showTouring && (
        <View style={styles.touringContainer}>
          <View style={styles.touringTip}>
            <Text style={styles.touringText}>💡 Swipe to compare designs</Text>
          </View>
          <View style={[styles.touringTip, { top: 120 }]}>
            <Text style={styles.touringText}>💡 Tap your answer before time runs out</Text>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  introContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: 48,
  },
  gameTitle: {
    fontSize: 36,
    fontWeight: 'bold',
    color: 'white',
    marginTop: 16,
    marginBottom: 8,
  },
  gameSubtitle: {
    fontSize: 18,
    color: 'rgba(255, 255, 255, 0.8)',
  },
  gameInfo: {
    marginBottom: 48,
  },
  infoText: {
    fontSize: 16,
    color: 'white',
    marginBottom: 8,
    textAlign: 'center',
  },
  buttonContainer: {
    width: '100%',
    gap: 16,
    alignItems: 'center',
  },
  playIconContainer: {
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  playText: {
    fontSize: 20,
    fontWeight: '900',
    color: '#DA972E',
    textTransform: 'uppercase',
    letterSpacing: 2,
  },
  splitButtonContainer: {
    flexDirection: 'row',
    width: '100%',
    gap: 8,
  },
  playForFreeButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingVertical: 16,
    paddingHorizontal: 16,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  playForFreeText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#DA972E',
  },
  boostButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 215, 0, 0.2)',
    paddingVertical: 16,
    paddingHorizontal: 16,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: 'rgba(255, 215, 0, 0.5)',
  },
  boostButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFD700',
  },
  premiumButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 215, 0, 0.2)',
    paddingVertical: 16,
    paddingHorizontal: 32,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: 'rgba(255, 215, 0, 0.5)',
    gap: 12,
  },
  premiumButtonText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#FFD700',
  },
  completeContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  resultContainer: {
    alignItems: 'center',
    marginBottom: 48,
  },
  resultTitle: {
    fontSize: 32,
    fontWeight: 'bold',
    color: 'white',
    marginTop: 16,
    marginBottom: 16,
  },
  resultScore: {
    fontSize: 24,
    fontWeight: '600',
    color: 'white',
    marginBottom: 16,
  },
  resultMessage: {
    fontSize: 18,
    color: 'rgba(255, 255, 255, 0.8)',
    textAlign: 'center',
    lineHeight: 24,
  },
  playAgainButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingVertical: 16,
    paddingHorizontal: 32,
    borderRadius: 12,
    marginBottom: 16,
  },
  playAgainButtonText: {
    fontSize: 18,
    fontWeight: '600',
    color: 'white',
  },
  closeButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
  },
  closeButtonText: {
    fontSize: 16,
    color: 'white',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 20,
  },
  progressContainer: {
    alignItems: 'center',
    flex: 1,
    marginHorizontal: 20,
  },
  progressBar: {
    width: 200,
    height: 6,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    borderRadius: 3,
    overflow: 'hidden',
    marginBottom: 8,
  },
  progressFill: {
    height: '100%',
    backgroundColor: 'white',
    borderRadius: 3,
  },
  progressText: {
    fontSize: 14,
    color: 'white',
    fontWeight: '600',
  },
  scoreContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  scoreText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: 'white',
  },
  gameContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  roundType: {
    fontSize: 24,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 32,
    textAlign: 'center',
  },
  clothingContainer: {
    alignItems: 'center',
    width: '100%',
  },
  clothingCard: {
    width: width - 80,
    height: height * 0.5,
    backgroundColor: 'white',
    borderRadius: 16,
    overflow: 'hidden',
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  clothingImage: {
    width: '100%',
    height: '70%',
  },
  clothingInfo: {
    padding: 20,
    alignItems: 'center',
  },
  clothingName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 8,
    textAlign: 'center',
  },
  designerName: {
    fontSize: 16,
    color: '#6b7280',
    marginBottom: 4,
  },
  styleName: {
    fontSize: 14,
    color: '#9ca3af',
    fontStyle: 'italic',
  },
  clothingNavigation: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 20,
    marginBottom: 24,
  },
  navButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  navButtonDisabled: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
  clothingCounter: {
    fontSize: 16,
    color: 'white',
    fontWeight: '600',
  },
  selectButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingVertical: 16,
    paddingHorizontal: 32,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.3)',
    gap: 12,
  },
  selectButtonText: {
    fontSize: 18,
    fontWeight: '600',
    color: 'white',
  },
  triviaContainer: {
    alignItems: 'center',
    width: '100%',
  },
  timerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 20,
    marginBottom: 32,
    gap: 8,
  },
  timerText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: 'white',
  },
  timerTextUrgent: {
    color: '#ef4444',
  },
  questionText: {
    fontSize: 20,
    fontWeight: '600',
    color: 'white',
    textAlign: 'center',
    marginBottom: 32,
    lineHeight: 28,
    paddingHorizontal: 20,
  },
  optionsContainer: {
    width: '100%',
    gap: 16,
  },
  optionButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  optionText: {
    fontSize: 16,
    color: 'white',
    textAlign: 'center',
    fontWeight: '500',
  },
  touringContainer: {
    position: 'absolute',
    top: 100,
    left: 20,
    right: 20,
    zIndex: 1000,
  },
  touringTip: {
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 8,
    marginBottom: 16,
    alignSelf: 'center',
  },
  touringText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '500',
    textAlign: 'center',
  },
  boostInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 215, 0, 0.2)',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: 'rgba(255, 215, 0, 0.5)',
    gap: 8,
    marginTop: 16,
  },
  boostInfoText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFD700',
  },
  boostResultText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFD700',
    marginTop: 16,
  },
});
