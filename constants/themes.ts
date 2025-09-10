export type Theme = {
  id: string;
  name: string;
  colors: {
    primary: string;
    secondary: string;
    accent: string;
    background: string;
    card: string;
    text: string;
    subtext: string;
    border: string;
    notification: string;
    success: string;
    warning: string;
    error: string;
  };
};

export const lightTheme: Theme = {
  id: 'light',
  name: 'Light',
  colors: {
    primary: '#8B5CF6', // Purple-500 - More vibrant
    secondary: '#A78BFA', // Purple-400
    accent: '#C4B5FD', // Purple-300 - Purple accent instead of orange
    background: '#FFFFFF',
    card: '#F9FAFB',
    text: '#1F2937',
    subtext: '#6B7280',
    border: '#E5E7EB',
    notification: '#EF4444',
    success: '#10B981',
    warning: '#F59E0B',
    error: '#EF4444',
  },
};

export const darkTheme: Theme = {
  id: 'dark',
  name: 'Dark',
  colors: {
    primary: '#8B5CF6', // Purple-500 - More vibrant
    secondary: '#A78BFA', // Purple-400
    accent: '#C4B5FD', // Purple-300 - Purple accent instead of orange
    background: '#111827',
    card: '#1F2937',
    text: '#F9FAFB',
    subtext: '#9CA3AF',
    border: '#374151',
    notification: '#EF4444',
    success: '#10B981',
    warning: '#F59E0B',
    error: '#EF4444',
  },
};

export const activeTheme = lightTheme;