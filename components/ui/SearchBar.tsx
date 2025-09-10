import React, { useState } from 'react';
import { View, TextInput, TouchableOpacity, StyleSheet } from 'react-native';
import { Search, X } from 'lucide-react-native';
import { activeTheme } from '../../constants/themes';

type SearchBarProps = {
  onSearch: (query: string) => void;
  placeholder?: string;
};

const SearchBar: React.FC<SearchBarProps> = ({ 
  onSearch, 
  placeholder = 'Search designs, designers, trends...' 
}) => {
  const [query, setQuery] = useState('');

  const handleClear = () => {
    setQuery('');
    onSearch('');
  };

  const handleSearch = () => {
    onSearch(query);
  };

  return (
    <View style={styles.container}>
      <View style={styles.searchBar}>
        <Search size={20} color={activeTheme.colors.subtext} />
        <TextInput
          style={styles.input}
          placeholder={placeholder}
          placeholderTextColor={activeTheme.colors.subtext}
          value={query}
          onChangeText={setQuery}
          onSubmitEditing={handleSearch}
          returnKeyType="search"
        />
        {query.length > 0 && (
          <TouchableOpacity onPress={handleClear}>
            <X size={20} color={activeTheme.colors.subtext} />
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 15,
    paddingVertical: 10,
    backgroundColor: activeTheme.colors.background,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: activeTheme.colors.card,
    borderRadius: 20,
    paddingHorizontal: 15,
    height: 44,
  },
  input: {
    flex: 1,
    marginLeft: 10,
    fontSize: 16,
    color: activeTheme.colors.text,
  },
});

export default SearchBar;