import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { Image } from 'expo-image';
import { X, ShoppingBag, Package, Clock } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useBasket, BasketItem } from '@/hooks/useBasket';
import { activeTheme } from '../../constants/themes';

interface BasketProps {
  userId: string;
  dcBalance: number;
  onCheckout: (items: BasketItem[]) => Promise<boolean>;
  onClose: () => void;
}

const Basket: React.FC<BasketProps> = ({ userId, dcBalance, onCheckout, onClose }) => {
  const insets = useSafeAreaInsets();
  const { 
    items,
    getItemsByStatus,
    getUpvotedItems,
    totalCost,
    updateQuantity,
    removeItem
  } = useBasket();

  const handleCheckout = async () => {
    if (totalCost > dcBalance) {
      return;
    }
    
    const success = await onCheckout(items);
    if (success) {
      onClose();
    }
  };

  const renderQuantityControls = (item: BasketItem) => (
    <View style={styles.quantityControls}>
      <TouchableOpacity 
        style={styles.quantityButton}
        onPress={() => updateQuantity(item.id, Math.max(0, item.quantity - 1))}
      >
        <Text style={styles.quantityButtonText}>-</Text>
      </TouchableOpacity>
      <Text style={styles.quantity}>{item.quantity}</Text>
      <TouchableOpacity 
        style={styles.quantityButton}
        onPress={() => updateQuantity(item.id, item.quantity + 1)}
      >
        <Text style={styles.quantityButtonText}>+</Text>
      </TouchableOpacity>
    </View>
  );

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending':
        return <Clock size={16} color={activeTheme.colors.subtext} />;
      case 'in_production':
        return <Package size={16} color={activeTheme.colors.subtext} />;
      case 'ready':
        return <ShoppingBag size={16} color={activeTheme.colors.success} />;
      default:
        return null;
    }
  };

  const renderBasketItem = (item: BasketItem) => (
    <View key={item.id} style={styles.basketItem}>
      <View style={styles.itemContent}>
        {item.imageUrl ? (
          <Image 
            source={{ uri: item.imageUrl }} 
            style={styles.itemImage}
            contentFit="cover"
          />
        ) : (
          <View style={[styles.itemImage, styles.itemPlaceholder]}>
            <Text style={styles.itemIcon}>{item.icon}</Text>
          </View>
        )}
        <View style={styles.itemDetails}>
          <View style={styles.itemHeader}>
            <Text style={styles.itemName}>{item.name}</Text>
            {item.status && (
              <View style={styles.statusContainer}>
                {getStatusIcon(item.status)}
                <Text style={styles.statusText}>
                  {item.status.replace('_', ' ').charAt(0).toUpperCase() + 
                   item.status.slice(1).replace('_', ' ')}
                </Text>
              </View>
            )}
          </View>
          <Text style={styles.itemPrice}>🪙 {item.price}</Text>
          {item.status === 'pending' && renderQuantityControls(item)}
        </View>
        <TouchableOpacity 
          style={styles.removeButton}
          onPress={() => removeItem(item.id)}
        >
          <X size={20} color={activeTheme.colors.subtext} />
        </TouchableOpacity>
      </View>
    </View>
  );

  const pendingItems = getItemsByStatus("pending");
  const inProductionItems = getItemsByStatus("in_production");
  const readyItems = getItemsByStatus("ready");
  const upvotedItems = getUpvotedItems();

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={onClose} style={styles.closeButton}>
          <X size={24} color={activeTheme.colors.text} />
        </TouchableOpacity>
        <Text style={styles.title}>Your Basket</Text>
      </View>

      <View style={styles.balanceContainer}>
        <Text style={styles.balanceLabel}>Available DC</Text>
        <Text style={styles.balanceAmount}>🪙 {dcBalance}</Text>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {pendingItems.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Pending Items</Text>
            {pendingItems.map(renderBasketItem)}
          </View>
        )}

        {inProductionItems.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>In Production</Text>
            {inProductionItems.map(renderBasketItem)}
          </View>
        )}

        {readyItems.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Ready for Pickup</Text>
            {readyItems.map(renderBasketItem)}
          </View>
        )}

        {upvotedItems.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Upvoted Items</Text>
            <View style={styles.upvotedGrid}>
              {upvotedItems.map(item => (
                <View key={item.id} style={styles.upvotedItem}>
                  {item.imageUrl ? (
                    <Image 
                      source={{ uri: item.imageUrl }} 
                      style={styles.upvotedImage}
                      contentFit="cover"
                    />
                  ) : (
                    <View style={[styles.upvotedImage, styles.itemPlaceholder]}>
                      <Text style={styles.itemIcon}>{item.icon}</Text>
                    </View>
                  )}
                  <Text style={styles.upvotedName}>{item.name}</Text>
                  <View style={styles.progressBar}>
                    <View 
                      style={[
                        styles.progressFill,
                        { width: `${item.readyPercentage || 0}%` }
                      ]} 
                    />
                  </View>
                  <Text style={styles.progressText}>{item.readyPercentage}% Ready</Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {items.length === 0 && (
          <View style={styles.emptyState}>
            <ShoppingBag size={48} color={activeTheme.colors.subtext} />
            <Text style={styles.emptyStateText}>Your basket is empty</Text>
          </View>
        )}
      </ScrollView>

      {items.length > 0 && (
        <View style={[styles.footer, { paddingBottom: insets.bottom + 16 }]}>
          <View style={styles.totalContainer}>
            <Text style={styles.totalLabel}>Total</Text>
            <Text style={styles.totalAmount}>🪙 {totalCost}</Text>
          </View>
          <TouchableOpacity 
            style={[
              styles.checkoutButton,
              totalCost > dcBalance && styles.checkoutButtonDisabled
            ]}
            onPress={handleCheckout}
            disabled={totalCost > dcBalance}
          >
            <Text style={styles.checkoutText}>
              {totalCost > dcBalance ? 'Insufficient DC' : 'Checkout'}
            </Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: activeTheme.colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: activeTheme.colors.border,
    position: 'relative',
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: activeTheme.colors.text,
  },
  closeButton: {
    position: 'absolute',
    left: 16,
    padding: 8,
  },
  balanceContainer: {
    padding: 16,
    backgroundColor: activeTheme.colors.card,
    borderBottomWidth: 1,
    borderBottomColor: activeTheme.colors.border,
  },
  balanceLabel: {
    fontSize: 14,
    color: activeTheme.colors.subtext,
    marginBottom: 4,
  },
  balanceAmount: {
    fontSize: 24,
    fontWeight: '700',
    color: activeTheme.colors.text,
  },
  content: {
    flex: 1,
  },
  section: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: activeTheme.colors.border,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: activeTheme.colors.text,
    marginBottom: 12,
  },
  basketItem: {
    marginBottom: 12,
    backgroundColor: activeTheme.colors.card,
    borderRadius: 12,
    overflow: 'hidden',
  },
  itemContent: {
    flexDirection: 'row',
    padding: 12,
  },
  itemImage: {
    width: 80,
    height: 80,
    borderRadius: 8,
  },
  itemPlaceholder: {
    backgroundColor: activeTheme.colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  itemIcon: {
    fontSize: 24,
    color: activeTheme.colors.text,
  },
  itemDetails: {
    flex: 1,
    marginLeft: 12,
  },
  itemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 4,
  },
  itemName: {
    flex: 1,
    fontSize: 16,
    fontWeight: '500',
    color: activeTheme.colors.text,
    marginRight: 8,
  },
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: activeTheme.colors.border,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 4,
  },
  statusText: {
    fontSize: 12,
    color: activeTheme.colors.subtext,
  },
  itemPrice: {
    fontSize: 14,
    color: activeTheme.colors.subtext,
    marginBottom: 8,
  },
  quantityControls: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  quantityButton: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: activeTheme.colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quantityButtonText: {
    fontSize: 16,
    color: activeTheme.colors.text,
  },
  quantity: {
    marginHorizontal: 12,
    fontSize: 16,
    color: activeTheme.colors.text,
  },
  removeButton: {
    padding: 8,
  },
  upvotedGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  upvotedItem: {
    width: '48%',
    backgroundColor: activeTheme.colors.card,
    borderRadius: 12,
    padding: 12,
  },
  upvotedImage: {
    width: '100%',
    height: 120,
    borderRadius: 8,
    marginBottom: 8,
  },
  upvotedName: {
    fontSize: 14,
    fontWeight: '500',
    color: activeTheme.colors.text,
    marginBottom: 8,
  },
  progressBar: {
    height: 4,
    backgroundColor: activeTheme.colors.border,
    borderRadius: 2,
    overflow: 'hidden',
    marginBottom: 4,
  },
  progressFill: {
    height: '100%',
    backgroundColor: activeTheme.colors.primary,
  },
  progressText: {
    fontSize: 12,
    color: activeTheme.colors.subtext,
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
  },
  emptyStateText: {
    fontSize: 16,
    color: activeTheme.colors.subtext,
    marginTop: 16,
  },
  footer: {
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: activeTheme.colors.border,
  },
  totalContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  totalLabel: {
    fontSize: 16,
    color: activeTheme.colors.text,
  },
  totalAmount: {
    fontSize: 20,
    fontWeight: '700',
    color: activeTheme.colors.text,
  },
  checkoutButton: {
    backgroundColor: activeTheme.colors.primary,
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  checkoutButtonDisabled: {
    backgroundColor: activeTheme.colors.border,
  },
  checkoutText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default Basket;