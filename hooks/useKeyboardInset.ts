import { useEffect, useRef } from 'react';
import { Keyboard, Platform, Animated } from 'react-native';

export function useKeyboardInset() {
  const inset = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const showEvt = Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const hideEvt = Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';

    const showSub = Keyboard.addListener(showEvt, (e) => {
      Animated.timing(inset, {
        toValue: e.endCoordinates.height,
        duration: Platform.OS === 'ios' ? e.duration || 250 : 150,
        useNativeDriver: false,
      }).start();
    });

    const hideSub = Keyboard.addListener(hideEvt, (e) => {
      Animated.timing(inset, {
        toValue: 0,
        duration: Platform.OS === 'ios' ? e?.duration || 200 : 120,
        useNativeDriver: false,
      }).start();
    });

    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, [inset]);

  return inset; // Animated.Value
}