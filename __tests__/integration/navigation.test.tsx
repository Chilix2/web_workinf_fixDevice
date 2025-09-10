import React from 'react';
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';

// Mock components
const MockHomeScreen = ({ navigation }: any) => (
  <div>
    <button onPress={() => navigation.navigate('Profile')}>Go to Profile</button>
    <button onPress={() => navigation.navigate('Search')}>Go to Search</button>
  </div>
);

const MockProfileScreen = ({ navigation }: any) => (
  <div>
    <button onPress={() => navigation.goBack()}>Go Back</button>
    <button onPress={() => navigation.navigate('Settings')}>Go to Settings</button>
  </div>
);

const MockSearchScreen = ({ navigation }: any) => (
  <div>
    <button onPress={() => navigation.goBack()}>Go Back</button>
  </div>
);

const MockSettingsScreen = ({ navigation }: any) => (
  <div>
    <button onPress={() => navigation.goBack()}>Go Back</button>
  </div>
);

const Stack = createStackNavigator();

const MockNavigator = () => (
  <NavigationContainer>
    <Stack.Navigator>
      <Stack.Screen name="Home" component={MockHomeScreen} />
      <Stack.Screen name="Profile" component={MockProfileScreen} />
      <Stack.Screen name="Search" component={MockSearchScreen} />
      <Stack.Screen name="Settings" component={MockSettingsScreen} />
    </Stack.Navigator>
  </NavigationContainer>
);

describe('Navigation Integration', () => {
  describe('Navigation Flows', () => {
    test('should navigate from home to profile', async () => {
      const { getByText } = render(<MockNavigator />);
      
      const profileButton = getByText('Go to Profile');
      fireEvent.press(profileButton);
      
      await waitFor(() => {
        expect(getByText('Go Back')).toBeTruthy();
        expect(getByText('Go to Settings')).toBeTruthy();
      });
    });

    test('should navigate from home to search', async () => {
      const { getByText } = render(<MockNavigator />);
      
      const searchButton = getByText('Go to Search');
      fireEvent.press(searchButton);
      
      await waitFor(() => {
        expect(getByText('Go Back')).toBeTruthy();
      });
    });

    test('should navigate back from profile to home', async () => {
      const { getByText } = render(<MockNavigator />);
      
      // Navigate to profile
      fireEvent.press(getByText('Go to Profile'));
      
      // Navigate back
      await waitFor(() => {
        fireEvent.press(getByText('Go Back'));
      });
      
      await waitFor(() => {
        expect(getByText('Go to Profile')).toBeTruthy();
        expect(getByText('Go to Search')).toBeTruthy();
      });
    });

    test('should navigate from profile to settings', async () => {
      const { getByText } = render(<MockNavigator />);
      
      // Navigate to profile
      fireEvent.press(getByText('Go to Profile'));
      
      // Navigate to settings
      await waitFor(() => {
        fireEvent.press(getByText('Go to Settings'));
      });
      
      await waitFor(() => {
        expect(getByText('Go Back')).toBeTruthy();
      });
    });
  });

  describe('Navigation State', () => {
    test('should maintain navigation state', async () => {
      const { getByText } = render(<MockNavigator />);
      
      // Navigate through multiple screens
      fireEvent.press(getByText('Go to Profile'));
      
      await waitFor(() => {
        fireEvent.press(getByText('Go to Settings'));
      });
      
      await waitFor(() => {
        fireEvent.press(getByText('Go Back'));
      });
      
      await waitFor(() => {
        fireEvent.press(getByText('Go Back'));
      });
      
      // Should be back at home
      await waitFor(() => {
        expect(getByText('Go to Profile')).toBeTruthy();
        expect(getByText('Go to Search')).toBeTruthy();
      });
    });
  });

  describe('Navigation Performance', () => {
    test('should handle rapid navigation', async () => {
      const { getByText } = render(<MockNavigator />);
      
      // Rapid navigation
      fireEvent.press(getByText('Go to Profile'));
      fireEvent.press(getByText('Go to Settings'));
      fireEvent.press(getByText('Go Back'));
      fireEvent.press(getByText('Go Back'));
      
      await waitFor(() => {
        expect(getByText('Go to Profile')).toBeTruthy();
      });
    });
  });
});
