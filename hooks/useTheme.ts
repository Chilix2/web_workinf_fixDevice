import { useState, useEffect } from 'react';
import { Appearance } from 'react-native';
import { lightTheme, darkTheme, Theme } from '../constants/themes';

export function useTheme() {
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    // Get initial color scheme
    const colorScheme = Appearance.getColorScheme();
    setIsDark(colorScheme === 'dark');

    // Listen for changes
    const subscription = Appearance.addChangeListener(({ colorScheme }) => {
      setIsDark(colorScheme === 'dark');
    });

    return () => subscription?.remove();
  }, []);

  const theme = isDark ? darkTheme : lightTheme;

  return {
    theme,
    isDark,
    toggleTheme: () => setIsDark(!isDark),
  };
}

