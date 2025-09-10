import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Modal,
  FlatList,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { ArrowLeft, Check, ChevronDown } from 'lucide-react-native';
import { useOnboardingStore } from '../../lib/store';
import { updateUserProfile } from '../../lib/auth';

type Gender = 'Woman' | 'Man';

interface SizePreferencesData {
  gender: string;
  sizes: Record<string, string>;
}

export default function SizePreferencesScreen() {
  const router = useRouter();
  const { userData, setUserData, user } = useOnboardingStore();
  
  const [gender, setGender] = useState<Gender>(userData.gender === 'male' ? 'Man' : 'Woman');
  const [womanSizes, setWomanSizes] = useState<Record<string, string>>({});
  const [manSizes, setManSizes] = useState<Record<string, string>>({});
  const [errors, setErrors] = useState<Record<string, boolean>>({});
  const [hasChanges, setHasChanges] = useState(false);
  const [showSizeModal, setShowSizeModal] = useState(false);
  const [selectedItem, setSelectedItem] = useState<string>('');

  useEffect(() => {
    if (userData.sizes && Object.keys(userData.sizes).length > 0) {
      if (gender === 'Woman') {
        setWomanSizes(userData.sizes);
      } else {
        setManSizes(userData.sizes);
      }
    }
  }, [userData.sizes, gender]);

  const mandatoryFields = {
    Woman: ['T-Shirt', 'Pullover', 'Jacket', 'Jeans', 'Tops', 'Shoes', 'Leggings'],
    Man: ['T-Shirt', 'Pullover', 'Jacket', 'Jeans', 'Shoes', 'Underwear', 'Business Shirts', 'Casual Shirts']
  };

  const allFields = {
    Woman: [
      'T-Shirt', 'Pullover', 'Jacket', 'Jeans', 'Tops', 'Shoes', 'Underwear', 'Bras',
      'Blouse', 'Tank Top', 'Crop Top', 'Blazer', 'Skirts', 'Leggings', 'Dress', 'Evening Dress',
      'Coat'
    ],
    Man: [
      'T-Shirt', 'Pullover', 'Jacket', 'Jeans', 'Shoes', 'Underwear', 'Business Shirts', 'Casual Shirts',
      'Blazer', 'Shorts', 'Coat'
    ]
  };

  const sizeOptions: Record<string, string[]> = {
    'T-Shirt': ['XXS', 'XS', 'S', 'M', 'L', 'XL', 'XXL', '3XL'],
    'Pullover': ['XXS', 'XS', 'S', 'M', 'L', 'XL', 'XXL', '3XL'],
    'Jacket': ['XXS', 'XS', 'S', 'M', 'L', 'XL', 'XXL', '3XL'],
    'Jeans': [
      'W24/L28', 'W24/L30', 'W24/L32', 'W26/L28', 'W26/L30', 'W26/L32',
      'W28/L28', 'W28/L30', 'W28/L32', 'W30/L28', 'W30/L30', 'W30/L32',
      'W32/L28', 'W32/L30', 'W32/L32', 'W34/L28', 'W34/L30', 'W34/L32'
    ],
    'Tops': ['XXS', 'XS', 'S', 'M', 'L', 'XL', 'XXL', '3XL'],
    'Shoes': [
      'EU 35 / US 5', 'EU 36 / US 6', 'EU 37 / US 6.5', 'EU 38 / US 7.5',
      'EU 39 / US 8.5', 'EU 40 / US 9', 'EU 41 / US 9.5', 'EU 42 / US 10',
      'EU 43 / US 10.5', 'EU 44 / US 11', 'EU 45 / US 11.5'
    ],
    'Underwear': ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
    'Bras': ['32A', '32B', '32C', '32D', '34A', '34B', '34C', '34D', '36A', '36B', '36C', '36D'],
    'Blouse': ['XXS', 'XS', 'S', 'M', 'L', 'XL', 'XXL'],
    'Tank Top': ['XXS', 'XS', 'S', 'M', 'L', 'XL', 'XXL'],
    'Crop Top': ['XXS', 'XS', 'S', 'M', 'L', 'XL', 'XXL'],
    'Blazer': gender === 'Woman' ? 
      ['34 (XS)', '36 (S)', '38 (S/M)', '40 (M)', '42 (M/L)', '44 (L)'] :
      ['44 (XS)', '46 (S)', '48 (S/M)', '50 (M)', '52 (M/L)', '54 (L)'],
    'Skirts': ['XXS', 'XS', 'S', 'M', 'L', 'XL', 'XXL'],
    'Leggings': ['XXS', 'XS', 'S', 'M', 'L', 'XL', 'XXL'],
    'Dress': ['XXS', 'XS', 'S', 'M', 'L', 'XL', 'XXL'],
    'Evening Dress': ['XXS', 'XS', 'S', 'M', 'L', 'XL', 'XXL'],
    'Coat': ['XXS', 'XS', 'S', 'M', 'L', 'XL', 'XXL'],
    'Shorts': ['XXS', 'XS', 'S', 'M', 'L', 'XL', 'XXL'],
    'Business Shirts': [
      '35/36 (XS)', '36/37 (XS/S)', '37/38 (S)', '38/39 (S/M)',
      '39/40 (M)', '40/41 (M/L)', '41/42 (L)', '42/43 (L/XL)'
    ],
    'Casual Shirts': ['XS', 'S', 'M', 'L', 'XL', 'XXL', '3XL']
  };

  const getCurrentSizes = () => gender === 'Woman' ? womanSizes : manSizes;
  
  const setCurrentSizes = (sizes: Record<string, string>) => {
    if (gender === 'Woman') {
      setWomanSizes(sizes);
    } else {
      setManSizes(sizes);
    }
  };

  const checkCompletion = () => {
    const currentSizes = getCurrentSizes();
    const currentMandatoryFields = mandatoryFields[gender];
    return currentMandatoryFields.every(field => currentSizes[field]);
  };

  const handleSizeChange = (item: string, size: string) => {
    const currentSizes = getCurrentSizes();
    const newSizes = { ...currentSizes };
    
    if (size === 'none') {
      delete newSizes[item];
    } else {
      newSizes[item] = size;
    }
    
    setCurrentSizes(newSizes);
    setErrors(prev => ({ ...prev, [item]: false }));
    setHasChanges(true);
  };

  const handleGenderChange = (newGender: Gender) => {
    setGender(newGender);
    setErrors({});
    setHasChanges(false);
  };

  const openSizeModal = (item: string) => {
    setSelectedItem(item);
    setShowSizeModal(true);
  };

  const selectSize = (size: string) => {
    handleSizeChange(selectedItem, size);
    setShowSizeModal(false);
  };

  const validateAndSubmit = async () => {
    const currentSizes = getCurrentSizes();
    const currentMandatoryFields = mandatoryFields[gender];
    const newErrors: Record<string, boolean> = {};
    let hasErrors = false;

    currentMandatoryFields.forEach(field => {
      if (!currentSizes[field]) {
        newErrors[field] = true;
        hasErrors = true;
      }
    });

    setErrors(newErrors);

    if (!hasErrors) {
      try {
        const sizeData: SizePreferencesData = {
          gender: gender.toLowerCase(),
          sizes: currentSizes
        };
        
        // Save to store for final profile creation
        setUserData(sizeData);
        router.push('/(onboarding)/profile-setup');
      } catch (error: any) {
        console.error('Error saving size preferences:', error);
        // Still navigate on error since this is just local storage
        router.push('/(onboarding)/profile-setup');
      }
    }
  };

  const isMandatory = (item: string) => {
    return mandatoryFields[gender].includes(item);
  };

  const renderSizeItem = ({ item }: { item: string }) => {
    const currentSizes = getCurrentSizes();
    const selectedSize = currentSizes[item];
    const isRequired = isMandatory(item);
    const hasError = errors[item];

    return (
      <View className="mb-4">
        <TouchableOpacity
          onPress={() => openSizeModal(item)}
          className="flex-row items-center justify-between py-3 border-b border-gray-200"
        >
          <View className="flex-row items-center">
            <Text className="text-base text-gray-900">{item}</Text>
            {isRequired && <Text className="text-red-500 ml-1">*</Text>}
          </View>
          
          <View className="flex-row items-center">
            <View className={`px-3 py-1 rounded-full mr-2 ${
              isRequired ? 'bg-purple-500' : 'bg-gray-200'
            }`}>
              <Text className={`text-sm ${
                isRequired ? 'text-white' : 'text-gray-700'
              }`}>
                {selectedSize || 'Select'}
              </Text>
            </View>
            <ChevronDown size={16} color="#6B7280" />
          </View>
        </TouchableOpacity>
        
        {hasError && (
          <Text className="text-xs text-red-500 mt-1 pl-1">Please fill out</Text>
        )}
      </View>
    );
  };

  return (
    <SafeAreaView className="flex-1 bg-white">
      <View className="flex-1">
        {/* Header */}
        <View className="flex-row items-center justify-between px-6 py-4">
          <TouchableOpacity
            onPress={() => router.back()}
            className="p-2"
          >
            <ArrowLeft size={20} color="#374151" />
          </TouchableOpacity>
          <Text className="text-lg font-medium text-gray-900">Size Preferences</Text>
          {checkCompletion() && (
            <TouchableOpacity
              onPress={validateAndSubmit}
              className="p-2"
            >
              <Check size={20} color="#8B5CF6" />
            </TouchableOpacity>
          )}
          {!checkCompletion() && <View className="w-10" />}
        </View>

        {/* Gender Tabs */}
        <View className="flex-row border-b border-gray-200 mx-6">
          {(['Woman', 'Man'] as Gender[]).map((genderType) => (
            <TouchableOpacity
              key={genderType}
              onPress={() => handleGenderChange(genderType)}
              className={`flex-1 py-3 border-b-2 ${
                gender === genderType ? 'border-purple-500' : 'border-transparent'
              }`}
            >
              <Text className={`text-center font-medium ${
                gender === genderType ? 'text-purple-500' : 'text-gray-500'
              }`}>
                {genderType}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Size List */}
        <ScrollView className="flex-1 px-6 py-4">
          {/* Required Sizes */}
          <View className="mb-6">
            <Text className="text-sm font-medium text-gray-500 mb-3">Required Sizes</Text>
            {mandatoryFields[gender].map((item) => (
              <View key={item}>
                {renderSizeItem({ item })}
              </View>
            ))}
          </View>

          {/* Optional Sizes */}
          <View className="mb-20">
            <Text className="text-sm font-medium text-gray-500 mb-3">Optional Sizes</Text>
            {allFields[gender]
              .filter(item => !isMandatory(item))
              .map((item) => (
                <View key={item}>
                  {renderSizeItem({ item })}
                </View>
              ))}
          </View>
        </ScrollView>

        {/* Bottom Button */}
        <View className="absolute bottom-0 left-0 right-0 p-4 bg-white border-t border-gray-200">
          <TouchableOpacity
            onPress={validateAndSubmit}
            disabled={!checkCompletion()}
            className={`py-3 rounded-md items-center ${
              checkCompletion() ? 'bg-purple-500' : 'bg-gray-200'
            }`}
          >
            <Text className={`font-medium text-base ${
              checkCompletion() ? 'text-white' : 'text-gray-400'
            }`}>
              Continue
            </Text>
          </TouchableOpacity>
        </View>

        {/* Size Selection Modal */}
        <Modal
          visible={showSizeModal}
          transparent
          animationType="slide"
          onRequestClose={() => setShowSizeModal(false)}
        >
          <View className="flex-1 justify-end bg-black bg-opacity-50">
            <View className="bg-white rounded-t-lg max-h-96">
              <View className="flex-row justify-between items-center p-4 border-b border-gray-200">
                <Text className="text-lg font-medium">Select {selectedItem} Size</Text>
                <TouchableOpacity onPress={() => setShowSizeModal(false)}>
                  <Text className="text-purple-500 font-medium">Done</Text>
                </TouchableOpacity>
              </View>
              
              <FlatList
                data={['none', ...(sizeOptions[selectedItem] || [])]}
                keyExtractor={(item) => item}
                renderItem={({ item }) => (
                  <TouchableOpacity
                    onPress={() => selectSize(item)}
                    className="py-4 px-4 border-b border-gray-100"
                  >
                    <Text className="text-base text-gray-900">
                      {item === 'none' ? 'Remove Size' : item}
                    </Text>
                  </TouchableOpacity>
                )}
              />
            </View>
          </View>
        </Modal>
      </View>
    </SafeAreaView>
  );
}
