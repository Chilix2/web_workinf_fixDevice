import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Modal,
  ScrollView,
  StyleSheet,
} from 'react-native';
import { ChevronDown, Check } from 'lucide-react-native';
import { responsiveSize } from '../../utils/screenUtils';
import { SizeOption } from '../../utils/sizeData';

interface StylishPickerProps {
  selectedValue: string;
  onValueChange: (value: string) => void;
  items: string[] | SizeOption[];
  placeholder?: string;
  style?: any;
}

export default function StylishPicker({
  selectedValue,
  onValueChange,
  items,
  placeholder = 'Select option',
  style
}: StylishPickerProps) {
  const [isVisible, setIsVisible] = useState(false);

  const getDisplayValue = () => {
    if (!selectedValue) return placeholder;
    
    // If items are SizeOption objects, find the matching display value
    if (items.length > 0 && typeof items[0] === 'object' && 'display' in items[0]) {
      const sizeOptions = items as SizeOption[];
      const found = sizeOptions.find(item => item.display === selectedValue);
      return found ? found.display : selectedValue;
    }
    
    return selectedValue;
  };

  const handleSelect = (value: string) => {
    onValueChange(value);
    setIsVisible(false);
  };

  return (
    <>
      <TouchableOpacity
        style={[styles.container, style]}
        onPress={() => setIsVisible(true)}
      >
        <Text style={[
          styles.selectedText,
          !selectedValue && styles.placeholderText
        ]}>
          {getDisplayValue()}
        </Text>
        <ChevronDown size={20} color="#6B7280" />
      </TouchableOpacity>

      <Modal
        visible={isVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setIsVisible(false)}
      >
        <TouchableOpacity
          style={styles.overlay}
          activeOpacity={1}
          onPress={() => setIsVisible(false)}
        >
          <View style={styles.modalContainer}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Select Size</Text>
              <TouchableOpacity
                onPress={() => setIsVisible(false)}
                style={styles.closeButton}
              >
                <Text style={styles.closeButtonText}>Done</Text>
              </TouchableOpacity>
            </View>
            
            <ScrollView style={styles.optionsList}>
              {items.map((item, index) => {
                const value = typeof item === 'object' ? item.display : item;
                const isSelected = selectedValue === value;
                
                return (
                  <TouchableOpacity
                    key={index}
                    style={[styles.option, isSelected && styles.selectedOption]}
                    onPress={() => handleSelect(value)}
                  >
                    <Text style={[
                      styles.optionText,
                      isSelected && styles.selectedOptionText
                    ]}>
                      {value}
                    </Text>
                    {isSelected && (
                      <Check size={20} color="#8B5CF6" />
                    )}
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </View>
        </TouchableOpacity>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: responsiveSize(16),
    paddingVertical: responsiveSize(14),
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#E5E7EB',
    borderRadius: responsiveSize(12),
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  selectedText: {
    fontSize: responsiveSize(16),
    color: '#374151',
    fontWeight: '500',
    flex: 1,
  },
  placeholderText: {
    color: '#9CA3AF',
    fontWeight: '400',
  },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContainer: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: responsiveSize(20),
    borderTopRightRadius: responsiveSize(20),
    maxHeight: '70%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: responsiveSize(20),
    paddingVertical: responsiveSize(16),
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  modalTitle: {
    fontSize: responsiveSize(18),
    fontWeight: '600',
    color: '#374151',
  },
  closeButton: {
    paddingHorizontal: responsiveSize(12),
    paddingVertical: responsiveSize(6),
  },
  closeButtonText: {
    fontSize: responsiveSize(16),
    fontWeight: '600',
    color: '#8B5CF6',
  },
  optionsList: {
    paddingHorizontal: responsiveSize(20),
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: responsiveSize(16),
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  selectedOption: {
    backgroundColor: '#F3F4F6',
    marginHorizontal: -responsiveSize(20),
    paddingHorizontal: responsiveSize(20),
    borderRadius: responsiveSize(8),
  },
  optionText: {
    fontSize: responsiveSize(16),
    color: '#374151',
  },
  selectedOptionText: {
    fontWeight: '600',
    color: '#8B5CF6',
  },
});


