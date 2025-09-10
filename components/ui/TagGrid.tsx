import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, FlatList } from 'react-native';
import { activeTheme } from '../../constants/themes';

type Tag = {
  id: string;
  name: string;
  count?: number;
  trending?: boolean;
};

type TagGridProps = {
  tags: Tag[];
  onSelectTag: (tag: Tag) => void;
  title?: string;
};

const TagGrid: React.FC<TagGridProps> = ({ tags, onSelectTag, title }) => {
  const renderTag = ({ item }: { item: Tag }) => (
    <TouchableOpacity 
      style={[
        styles.tagContainer,
        item.trending && styles.trendingTag
      ]} 
      onPress={() => onSelectTag(item)}
    >
      <Text style={[
        styles.tagName,
        item.trending && styles.trendingTagText
      ]}>
        #{item.name}
      </Text>
      {item.count !== undefined && (
        <Text style={styles.tagCount}>{item.count}</Text>
      )}
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      {title && <Text style={styles.title}>{title}</Text>}
      <FlatList
        data={tags}
        renderItem={renderTag}
        keyExtractor={(item) => item.id}
        numColumns={3}
        columnWrapperStyle={styles.columnWrapper}
        scrollEnabled={false}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: 10,
    paddingHorizontal: 15,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 10,
    color: activeTheme.colors.text,
  },
  columnWrapper: {
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  tagContainer: {
    flex: 1,
    backgroundColor: activeTheme.colors.card,
    borderRadius: 8,
    padding: 12,
    marginHorizontal: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  trendingTag: {
    backgroundColor: activeTheme.colors.primary,
  },
  tagName: {
    fontSize: 14,
    color: activeTheme.colors.text,
    fontWeight: '500',
    textAlign: 'center',
  },
  trendingTagText: {
    color: 'white',
  },
  tagCount: {
    fontSize: 12,
    color: activeTheme.colors.subtext,
    marginTop: 5,
  },
});

export default TagGrid;