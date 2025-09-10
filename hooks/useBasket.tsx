import { createContext, useContext, useState, useEffect, type ReactNode } from "react";
import AsyncStorage from '@react-native-async-storage/async-storage';

const BASKET_STORAGE_KEY = '@dc_store_basket';

export interface BasketItem {
  id: string;
  name: string;
  icon: string;
  price: number;
  quantity: number;
  type: "subscription" | "feature" | "bundle" | "lottery_ticket";
  status?: "in_production" | "shipping_soon" | "ready" | "pending";
  estimatedDelivery?: string;
  readyPercentage?: number;
}

interface BasketContextType {
  items: BasketItem[];
  addItem: (item: Omit<BasketItem, "quantity">) => void;
  removeItem: (id: string) => void;
  updateQuantity: (id: string, quantity: number) => void;
  clearBasket: () => void;
  itemCount: number;
  totalCost: number;
  getItemsByType: (type: BasketItem["type"]) => BasketItem[];
  getItemsByStatus: (status: BasketItem["status"]) => BasketItem[];
  getUpvotedItems: () => BasketItem[];
  isLoading: boolean;
}

const BasketContext = createContext<BasketContextType | undefined>(undefined);

export function BasketProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<BasketItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Load basket from storage on mount
  useEffect(() => {
    loadBasket();
  }, []);

  // Save basket to storage whenever it changes
  useEffect(() => {
    if (!isLoading) {
      saveBasket();
    }
  }, [items]);

  const loadBasket = async () => {
    try {
      const savedBasket = await AsyncStorage.getItem(BASKET_STORAGE_KEY);
      if (savedBasket) {
        setItems(JSON.parse(savedBasket));
      }
    } catch (error) {
      console.error('Error loading basket:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const saveBasket = async () => {
    try {
      await AsyncStorage.setItem(BASKET_STORAGE_KEY, JSON.stringify(items));
    } catch (error) {
      console.error('Error saving basket:', error);
    }
  };

  const addItem = (item: Omit<BasketItem, "quantity">) => {
    setItems((prevItems) => {
      const existingItem = prevItems.find((i) => i.id === item.id);
      if (existingItem) {
        return prevItems.map((i) => 
          i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i
        );
      }
      return [...prevItems, { ...item, quantity: 1 }];
    });
  };

  const removeItem = (id: string) => {
    setItems((prevItems) => prevItems.filter((item) => item.id !== id));
  };

  const updateQuantity = (id: string, quantity: number) => {
    setItems((prevItems) => 
      prevItems.map((item) => 
        item.id === id ? { ...item, quantity } : item
      )
    );
  };

  const clearBasket = () => {
    setItems([]);
  };

  const getItemsByType = (type: BasketItem["type"]) => {
    return items.filter(item => item.type === type);
  };

  const getItemsByStatus = (status: BasketItem["status"]) => {
    return items.filter(item => item.status === status);
  };

  const getUpvotedItems = () => {
    return items.filter(item => item.readyPercentage !== undefined);
  };

  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const totalCost = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

  return (
    <BasketContext.Provider
      value={{
        items,
        addItem,
        removeItem,
        updateQuantity,
        clearBasket,
        itemCount,
        totalCost,
        getItemsByType,
        getItemsByStatus,
        getUpvotedItems,
        isLoading,
      }}
    >
      {!isLoading && children}
    </BasketContext.Provider>
  );
}

export function useBasket() {
  const context = useContext(BasketContext);
  if (context === undefined) {
    throw new Error("useBasket must be used within a BasketProvider");
  }
  return context;
}