import { useState, useEffect } from 'react';
import { useOnboardingStore } from '../store/onboardingStore';

export function useAuthMock() {
  const { isAuthenticated, signOut } = useOnboardingStore();
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Simulate auth check loading
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 1000);

    return () => clearTimeout(timer);
  }, []);

  const login = (email: string, password: string): Promise<boolean> => {
    return new Promise((resolve) => {
      // Simulate API request
      setTimeout(() => {
        // For demo, any login attempt works
        resolve(true);
      }, 1500);
    });
  };

  const sendOtp = (email: string): Promise<boolean> => {
    return new Promise((resolve) => {
      // Simulate sending OTP
      setTimeout(() => {
        resolve(true);
      }, 1000);
    });
  };

  const verifyOtp = (otp: string): Promise<boolean> => {
    return new Promise((resolve) => {
      // For demo, any 6-digit OTP works
      setTimeout(() => {
        resolve(otp.length === 6);
      }, 1000);
    });
  };

  return {
    isAuthenticated,
    isLoading,
    login,
    sendOtp,
    verifyOtp,
    signOut,
  };
}