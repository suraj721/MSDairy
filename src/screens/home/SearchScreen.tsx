import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, FontSize, FontWeight, Spacing, BorderRadius } from '../../constants';
import { SearchBar } from '../../components/common/SearchBar';
import { ProductCard } from '../../components/common/ProductCard';
import { searchProducts } from '../../data/products';
import { Ionicons } from '@expo/vector-icons';
import { Header } from '../../components/common/Header';

const POPULAR_SEARCHES = ['Fresh Milk', 'Paneer', 'Ghee', 'Dog Food', 'Cat Food', 'Curd', 'Mozzarella', 'Butter'];

interface Props {
  navigation: any;
}

export const SearchScreen: React.FC<Props> = ({ navigation }) => {
  const [query, setQuery] = useState('');
  const results = query.length > 1 ? searchProducts(query) : [];

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={22} color={Colors.textPrimary} />
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <SearchBar
            value={query}
            onChangeText={setQuery}
            onClear={() => setQuery('')}
            placeholder="Search products, brands..."
          />
        </View>
      </View>

      {query.length === 0 ? (
        <View style={styles.suggestions}>
          <Text style={styles.suggestionsTitle}>Popular Searches</Text>
          <View style={styles.tagsGrid}>
            {POPULAR_SEARCHES.map(term => (
              <TouchableOpacity
                key={term}
                style={styles.tag}
                onPress={() => setQuery(term)}
              >
                <Ionicons name="trending-up-outline" size={14} color={Colors.primary} />
                <Text style={styles.tagText}>{term}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={[styles.suggestionsTitle, { marginTop: Spacing.xl }]}>Browse Categories</Text>
          <View style={styles.categoriesGrid}>
            {[
              { name: 'Milk', emoji: '🥛', cat: 'milk' },
              { name: 'Dairy', emoji: '🧀', cat: 'dairy' },
              { name: 'Pet Food', emoji: '🐾', cat: 'pet-food' },
              { name: 'Accessories', emoji: '🎀', cat: 'pet-accessories' },
            ].map(c => (
              <TouchableOpacity
                key={c.cat}
                style={styles.categoryCard}
                onPress={() => navigation.navigate('ProductList', { category: c.cat, title: c.name })}
              >
                <Text style={styles.categoryEmoji}>{c.emoji}</Text>
                <Text style={styles.categoryName}>{c.name}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      ) : results.length === 0 ? (
        <View style={styles.noResults}>
          <Text style={styles.noResultsEmoji}>🔍</Text>
          <Text style={styles.noResultsTitle}>No results found</Text>
          <Text style={styles.noResultsSubtitle}>Try searching for something else</Text>
        </View>
      ) : (
        <FlatList
          data={results}
          renderItem={({ item }) => (
            <ProductCard
              product={item}
              onPress={() => navigation.navigate('ProductDetail', { productId: item.id })}
              variant="horizontal"
            />
          )}
          keyExtractor={item => item.id}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          ListHeaderComponent={() => (
            <Text style={styles.resultsLabel}>{results.length} results for "{query}"</Text>
          )}
        />
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.white },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.base,
    paddingBottom: Spacing.md,
    gap: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  suggestions: { padding: Spacing.base },
  suggestionsTitle: { fontSize: FontSize.base, fontWeight: FontWeight.bold, color: Colors.textPrimary, marginBottom: Spacing.md },
  tagsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
  tag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    backgroundColor: Colors.primaryPale,
    borderRadius: BorderRadius.full,
  },
  tagText: { fontSize: FontSize.sm, color: Colors.primary, fontWeight: FontWeight.medium },
  categoriesGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.md },
  categoryCard: {
    width: '47%',
    backgroundColor: Colors.background,
    borderRadius: BorderRadius.xl,
    padding: Spacing.base,
    alignItems: 'center',
    gap: Spacing.sm,
  },
  categoryEmoji: { fontSize: 32 },
  categoryName: { fontSize: FontSize.base, fontWeight: FontWeight.semiBold, color: Colors.textPrimary },
  noResults: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: Spacing.md },
  noResultsEmoji: { fontSize: 56 },
  noResultsTitle: { fontSize: FontSize.xl, fontWeight: FontWeight.bold, color: Colors.textPrimary },
  noResultsSubtitle: { fontSize: FontSize.base, color: Colors.textTertiary },
  listContent: { padding: Spacing.base, paddingBottom: 100 },
  resultsLabel: { fontSize: FontSize.sm, color: Colors.textTertiary, marginBottom: Spacing.md },
});
