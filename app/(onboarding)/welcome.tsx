import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';

export default function WelcomeScreen() {
  const router = useRouter();

  return (
    <SafeAreaView className="flex-1 bg-white">
      <LinearGradient
        colors={['#8B5CF6', '#A78BFA']}
        className="flex-1"
      >
        <View className="flex-1 justify-center items-center px-6">
          <View className="items-center space-y-6">
            {/* App Icon/Logo */}
            <View className="w-24 h-24 bg-white rounded-full items-center justify-center mb-8">
              <Text className="text-2xl font-bold text-purple-500">DD</Text>
            </View>

            {/* Welcome Text */}
            <View className="items-center space-y-4">
              <Text className="text-3xl font-bold text-white text-center">
                Welcome to{'\n'}Designers Design
              </Text>
              <Text className="text-lg text-purple-100 text-center leading-relaxed">
                Let's set up your profile to get{'\n'}personalized fashion recommendations
              </Text>
            </View>

            {/* Get Started Button */}
            <TouchableOpacity
              onPress={() => router.push('/(onboarding)/personal-info')}
              className="bg-white rounded-full py-4 px-8 mt-12"
            >
              <Text className="text-purple-500 font-semibold text-lg">Get Started</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Bottom Text */}
        <View className="pb-8 px-6">
          <Text className="text-purple-100 text-center text-sm">
            This will only take a few minutes
          </Text>
        </View>
      </LinearGradient>
    </SafeAreaView>
  );
}


