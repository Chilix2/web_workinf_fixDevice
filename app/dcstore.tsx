import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { useRouter } from 'expo-router';
import { ArrowLeft, Sparkles, ShoppingCart } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import CommunityHeader from '../components/ui/CommunityHeader';
import { DCWallet } from '../components/ui/DCWallet';
import Basket from '../components/ui/Basket';
import { SubscriptionCard } from '../components/ui/SubscriptionCard';
import { FeatureCard } from '../components/ui/FeatureCard';
import { BundleCard } from '../components/ui/BundleCard';
import { LotteryCard } from '../components/ui/LotteryCard';
import { BasketProvider, useBasket } from '../hooks/useBasket';
import { activeTheme } from '../constants/themes';
import { getUserById } from '../constants/mockData';
import { getTargetTime, formatDate } from '../utils/countdownUtils';

function BasketButton({ onPress }: { onPress: () => void }) {
  const { itemCount } = useBasket();
  
  return (
    <TouchableOpacity onPress={onPress} style={styles.basketButton}>
      <ShoppingCart color={activeTheme.colors.primary} size={24} />
      {itemCount > 0 && (
        <View style={styles.basketBadge}>
          <Text style={styles.basketCount}>{itemCount}</Text>
        </View>
      )}
    </TouchableOpacity>
  );
}

export default function DCStore() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [isBasketOpen, setIsBasketOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('dcstore');
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });
  const [userDC, setUserDC] = useState(540);
  const [isProcessing, setIsProcessing] = useState(false);
  const [nextDrawingDate, setNextDrawingDate] = useState('');
  
  const designer = getUserById('user2');

  useEffect(() => {
    function updateCountdown() {
      const now = new Date();
      const targetDate = getTargetTime();
      const difference = targetDate.getTime() - now.getTime();

      if (difference <= 0) {
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0 });
        return;
      }

      const days = Math.floor(difference / (1000 * 60 * 60 * 24));
      const hours = Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((difference % (1000 * 60)) / 1000);

      setTimeLeft({ days, hours, minutes, seconds });
      setNextDrawingDate(formatDate(targetDate));
    }

    updateCountdown();
    const interval = setInterval(updateCountdown, 1000);
    return () => clearInterval(interval);
  }, []);

  const handleTabPress = (tab: string) => {
    setActiveTab(tab);
    if (tab === 'challenges') {
      router.push('/(tabs)/community');
    }
  };

  const handleCheckout = async (items: any[]) => {
    if (isProcessing) return false;
    
    setIsProcessing(true);
    try {
      const response = await fetch('/api/checkout', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userId: 'user123',
          items,
        }),
      });

      if (!response.ok) {
        throw new Error('Checkout failed');
      }

      const data = await response.json();
      setUserDC(data.newBalance);
      return true;
    } catch (error) {
      console.error('Checkout error:', error);
      return false;
    } finally {
      setIsProcessing(false);
    }
  };

  const renderHorizontalSection = (title: string, items: any[]) => (
    <View style={styles.section}>
      <View style={styles.sectionHeader}>
        <View style={styles.sectionAccent} />
        <Text style={styles.sectionTitle}>{title}</Text>
        <View style={styles.sectionLine} />
      </View>
      <ScrollView 
        horizontal 
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.horizontalScrollContent}
      >
        {items.map((item, index) => (
          <BundleCard
            key={index}
            title={item.title}
            imageUrl={item.imageUrl}
            price={item.price}
          />
        ))}
      </ScrollView>
    </View>
  );

  return (
    <BasketProvider>
      <View style={styles.container}>


        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <View style={styles.sectionAccent} />
              <Text style={styles.sectionTitle}>Grand Prix</Text>
              <View style={styles.sectionLine} />
            </View>

            <View style={{ position: 'relative', width: '100%' }}>
              <Image 
                source={{ uri: 'https://aligntex.com/wp-content/uploads/2024/11/Repreve-1024x683.jpg.webp' }}
                style={StyleSheet.absoluteFillObject}
                resizeMode="cover"
              />
              
              <View style={styles.grandPrixContent}>
                <View style={{ flex: 1, padding: 15 }}>
                  <View style={styles.countdownHeader}>
                    <Text style={styles.countdownTitle}>{designer?.username}</Text>
                    <View style={styles.countdownSeparator} />
                  </View>

                  <View style={styles.countdownContent}>
                    <View style={styles.countdown}>
                      <View style={styles.timeUnits}>
                        <Text style={styles.countdownTime}>
                          {String(timeLeft.hours).padStart(2, '0')}
                          <Text style={styles.unitLabel}>HRS</Text>
                          {String(timeLeft.minutes).padStart(2, '0')}
                          <Text style={styles.unitLabel}>MINS</Text>
                          {String(timeLeft.seconds).padStart(2, '0')}
                          <Text style={styles.unitLabel}>SECS</Text>
                        </Text>
                      </View>
                      <Text style={styles.countdownDate}>{nextDrawingDate}</Text>
                    </View>
                  </View>
                </View>

                {designer && (
                  <TouchableOpacity 
                    onPress={() => router.push(`/(creator)/${designer.id}`)}
                  >
                    <Image 
                      source={{ uri: designer.avatar }} 
                      style={styles.designerAvatar} 
                    />
                  </TouchableOpacity>
                )}
              </View>
            </View>

            <ScrollView 
              horizontal 
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.horizontalScrollContent}
            >
              <LotteryCard
                title="Fashion Week VIP Pass"
                imageUrl="https://images.pexels.com/photos/7679720/pexels-photo-7679720.jpeg"
                price={500}
                ticketLimit={3}
                ticketsOwned={0}
                totalTickets={100}
                drawDate={nextDrawingDate}
                description="Win a VIP pass to Paris Fashion Week with exclusive backstage access"
                isPremium={true}
              />
              <LotteryCard
                title="Luxury Designer Bundle"
                imageUrl="https://images.pexels.com/photos/2466756/pexels-photo-2466756.jpeg"
                price={300}
                ticketLimit={5}
                ticketsOwned={0}
                totalTickets={200}
                drawDate={nextDrawingDate}
                description="Win a bundle of limited edition designer clothing items"
                isPremium={true}
              />
            </ScrollView>
          </View>

          {renderHorizontalSection('Summer Essentials', [
            {
              title: 'Beach Collection',
              imageUrl: 'https://images.pexels.com/photos/1021693/pexels-photo-1021693.jpeg',
              price: 450
            },
            {
              title: 'Tropical Vibes',
              imageUrl: 'https://images.pexels.com/photos/2229490/pexels-photo-2229490.jpeg',
              price: 380
            },
            {
              title: 'Summer Sports',
              imageUrl: 'https://images.pexels.com/photos/2827392/pexels-photo-2827392.jpeg',
              price: 320
            }
          ])}

          {renderHorizontalSection('Dresses Collection', [
            {
              title: 'Summer Maxi',
              imageUrl: 'https://images.pexels.com/photos/1021693/pexels-photo-1021693.jpeg',
              price: 280
            },
            {
              title: 'Beach Dress',
              imageUrl: 'https://images.pexels.com/photos/2229490/pexels-photo-2229490.jpeg',
              price: 220
            },
            {
              title: 'Evening Gown',
              imageUrl: 'https://images.pexels.com/photos/2827392/pexels-photo-2827392.jpeg',
              price: 450
            }
          ])}

          {renderHorizontalSection('Summer Vibes', [
            {
              title: 'Coastal Breeze',
              imageUrl: 'https://images.pexels.com/photos/1021693/pexels-photo-1021693.jpeg',
              price: 350
            },
            {
              title: 'Sunset Paradise',
              imageUrl: 'https://images.pexels.com/photos/2229490/pexels-photo-2229490.jpeg',
              price: 400
            },
            {
              title: 'Island Life',
              imageUrl: 'https://images.pexels.com/photos/2827392/pexels-photo-2827392.jpeg',
              price: 380
            }
          ])}
        </ScrollView>

        {isBasketOpen && (
          <Basket
            userId="user123"
            dcBalance={userDC}
            onCheckout={handleCheckout}
            onClose={() => setIsBasketOpen(false)}
          />
        )}
      </View>
    </BasketProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: activeTheme.colors.background,
  },

  content: {
    flex: 1,
  },
  section: {
    marginBottom: 30,
    paddingHorizontal: 15,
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
  sectionTitle: {
    marginLeft: 8,
    fontSize: 20,
    fontWeight: '700',
    color: activeTheme.colors.text,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  sectionLine: {
    flex: 1,
    height: 1,
    marginLeft: 8,
    backgroundColor: `${activeTheme.colors.primary}50`,
  },
  horizontalScrollContent: {
    paddingVertical: 10,
    paddingRight: 15,
    gap: 12,
  },
  grandPrixContainer: {
    position: 'relative',
    borderRadius: 16,
    overflow: 'hidden',
    minHeight: 160,
  },
  racingStripe: {
    position: 'absolute',
    width: '200%',
    height: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
  grandPrixContent: {
    flexDirection: 'row',
    padding: 15,
    gap: 15,
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  countdownSection: {
    flex: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 12,
    padding: 15,
  },
  designerAvatar: {
    width: 80,
    height: 80,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  countdownHeader: {
    marginBottom: 20,
  },
  countdownTitle: {
    fontSize: 18,
    fontWeight: '900',
    color: 'white',
    textTransform: 'uppercase',
    letterSpacing: 1,
    textAlign: 'center',
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  countdownSeparator: {
    height: 2,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    marginTop: 15,
  },
  countdownContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  countdown: {
    flex: 1,
  },
  countdownTime: {
    fontSize: 32,
    fontWeight: '900',
    color: 'white',
    letterSpacing: 2,
    textAlign: 'center',
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  timeUnits: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  unitLabel: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.7)',
    marginLeft: 4,
    marginRight: 8,
    fontWeight: '600',
  },
  countdownDate: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.7)',
    marginTop: 8,
    textAlign: 'center',
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  basketButton: {
    marginLeft: 0,
    padding: 8,
  },
  basketBadge: {
    position: 'absolute',
    top: 0,
    right: 0,
    backgroundColor: '#EF4444',
    width: 18,
    height: 18,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  basketCount: {
    color: 'white',
    fontSize: 10,
    fontWeight: '700',
  },
});