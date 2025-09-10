// Simple store implementation for onboarding
// Since Zustand is causing issues, we'll use a simpler approach

import AsyncStorage from '@react-native-async-storage/async-storage';

interface UserData {
  email: string;
  fullName: string;
  username: string;
  phoneNumber: string;
  phoneCountryCode: string;
  password?: string;
  gender: 'male' | 'female' | 'other' | 'prefer_not_to_say';
  sizes: Record<string, string>;
  outfitStyle: string;
  photoUrl: string;
  dateOfBirth?: string;
  onboardingStep?: string;
  onboardingCompleted: boolean;
}

const defaultUserData: UserData = {
  email: '',
  fullName: '',
  username: '',
  phoneNumber: '',
  phoneCountryCode: '+44',
  gender: 'female',
  sizes: {},
  outfitStyle: '',
  photoUrl: '',
  onboardingCompleted: false,
};

// In-memory store
let currentUserData = { ...defaultUserData };
let currentUser: any = null;

// Store functions
const storeActions = {
  setEmail: (email: string) => {
    currentUserData.email = email;
    saveToStorage();
  },
  
  setUserData: (data: Partial<UserData>) => {
    currentUserData = { ...currentUserData, ...data };
    saveToStorage();
  },
  
  setUser: (user: any) => {
    currentUser = user;
  },
  
  resetUserData: () => {
    currentUserData = { ...defaultUserData };
    currentUser = null;
    clearStorage();
  },
  
  clearOnboarding: () => {
    currentUserData = { ...defaultUserData };
    currentUser = null;
    clearStorage();
  },
};

// Storage helpers
const STORAGE_KEY = 'onboarding-storage';

const saveToStorage = async () => {
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(currentUserData));
  } catch (error) {
    console.error('Failed to save onboarding data:', error);
  }
};

const loadFromStorage = async () => {
  try {
    const stored = await AsyncStorage.getItem(STORAGE_KEY);
    if (stored) {
      currentUserData = { ...defaultUserData, ...JSON.parse(stored) };
    }
  } catch (error) {
    console.error('Failed to load onboarding data:', error);
  }
};

const clearStorage = async () => {
  try {
    await AsyncStorage.removeItem(STORAGE_KEY);
  } catch (error) {
    console.error('Failed to clear onboarding data:', error);
  }
};

// Initialize by loading from storage
loadFromStorage();

// Export hook-like function for compatibility
export const useOnboardingStore = () => {
  return {
    userData: currentUserData,
    user: currentUser,
    ...storeActions,
    getState: () => ({
      userData: currentUserData,
      user: currentUser,
      ...storeActions,
    }),
  };
};

// For use outside React components
export const getOnboardingState = () => ({
  userData: currentUserData,
  user: currentUser,
  ...storeActions,
});

// Safe version for SSR or when store isn't available
export const useOnboardingStoreSafe = () => {
  try {
    return useOnboardingStore();
  } catch (error) {
    console.warn('Failed to use onboarding store:', error);
    return {
      userData: defaultUserData,
      user: null,
      setEmail: () => {},
      setUserData: () => {},
      setUser: () => {},
      resetUserData: () => {},
      clearOnboarding: () => {},
      getState: () => ({ userData: defaultUserData, user: null }),
    };
  }
};