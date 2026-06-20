import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Colors, FontSize, FontWeight, Spacing, BorderRadius, Shadows } from '../../constants';
import { Header } from '../../components/common/Header';
import { ProductCard } from '../../components/common/ProductCard';
import { SearchBar } from '../../components/common/SearchBar';
import { Badge } from '../../components/common/Badge';
import { products } from '../../data/products';
import { useCartStore } from '../../store/cartStore';

const PET_TABS = [
  { id: 'all', label: 'All', emoji: '🐾' },
  { id: 'dog', label: 'Dogs', emoji: '🐕' },
  { id: 'cat', label: 'Cats', emoji: '🐈' },
  { id: 'bird', label: 'Birds', emoji: '🐦' },
  { id: 'accessories', label: 'Accessories', emoji: '🎀' },
];

interface Props {
  navigation: any;
  route: any;
}

export const PetShopScreen: React.FC<Props> = ({ navigation, route }) => {
  const [activeTab, setActiveTab] = useState(route.params?.type || 'all');
  const [search, setSearch] = useState('');
  const { getTotalItems } = useCartStore();
  const cartCount = getTotalItems();

  const petProducts = products.filter(p => {
    const isPetRelated = p.category === 'pet-food' || p.category === 'pet-accessories' || p.category === 'grooming-product';
    if (!isPetRelated) return false;
    if (search) {
      const q = search.toLowerCase();
      return p.name.toLowerCase().includes(q) || p.description.toLowerCase().includes(q);
    }
    if (activeTab === 'all') return true;
    if (activeTab === 'accessories') return p.category === 'pet-accessories' || p.category === 'grooming-product';
    return p.subCategory === activeTab;
  });

  const featuredPetBrands = [
    { name: 'Royal Canin', emoji: '👑', color: '#FFF8E1' },
    { name: 'Pedigree', emoji: '🦴', color: '#E8F5E9' },
    { name: 'Whiskas', emoji: '🐟', color: '#E3F2FD' },
    { name: 'Drools', emoji: '🍖', color: '#FCE4EC' },
  ];

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <Header
        title="Pet Shop"
        onBack={() => navigation.goBack()}
        rightComponent={
          <TouchableOpacity onPress={() => navigation.navigate('Cart')}>
            <Ionicons name="bag-outline" size={22} color={Colors.textPrimary} />
            <Badge count={cartCount} />
          </TouchableOpacity>
        }
      />

      <FlatList
        data={petProducts}
        renderItem={({ item }) => (
          <ProductCard
            product={item}
            onPress={() => navigation.navigate('ProductDetail', { productId: item.id })}
          />
        )}
        keyExtractor={item => item.id}
        numColumns={2}
        contentContainerStyle={styles.listContent}
        columnWrapperStyle={styles.columnWrapper}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={() => (
          <View>
            {/* Search */}
            <View style={styles.searchSection}>
              <SearchBar
                value={search}
                onChangeText={setSearch}
                placeholder="Search pet products..."
                onClear={() => setSearch('')}
              />
            </View>

            {/* Featured Brands */}
            <View style={styles.brandsSection}>
              <Text style={styles.brandsTitle}>Popular Brands</Text>
              <View style={styles.brandsRow}>
                {featuredPetBrands.map(brand => (
                  <View key={brand.name} style={[styles.brandChip, { backgroundColor: brand.color }]}>
                    <Text style={styles.brandEmoji}>{brand.emoji}</Text>
                    <Text style={styles.brandName}>{brand.name}</Text>
                  </View>
                ))}
              </View>
            </View>

            {/* Tabs */}
            <FlatList
              data={PET_TABS}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={[styles.tab, activeTab === item.id && styles.tabActive]}
                  onPress={() => setActiveTab(item.id)}
                >
                  <Text style={styles.tabEmoji}>{item.emoji}</Text>
                  <Text style={[styles.tabLabel, activeTab === item.id && styles.tabLabelActive]}>
                    {item.label}
                  </Text>
                </TouchableOpacity>
              )}
              keyExtractor={item => item.id}
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.tabsContent}
              style={styles.tabsContainer}
            />

            <Text style={styles.resultsCount}>{petProducts.length} products</Text>
          </View>
        )}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  searchSection: { padding: Spacing.base, backgroundColor: Colors.white, paddingBottom: Spacing.md },
  brandsSection: { backgroundColor: Colors.white, paddingHorizontal: Spacing.base, paddingBottom: Spacing.base },
  brandsTitle: { fontSize: FontSize.base, fontWeight: FontWeight.bold, color: Colors.textPrimary, marginBottom: Spacing.md },
  brandsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
  brandChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
  },
  brandEmoji: { fontSize: 16 },
  brandName: { fontSize: FontSize.sm, fontWeight: FontWeight.semiBold, color: Colors.textPrimary },
  tabsContainer: { backgroundColor: Colors.white },
  tabsContent: { paddingHorizontal: Spacing.base, paddingBottom: Spacing.md, gap: Spacing.sm },
  tab: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.background,
    borderWidth: 1.5,
    borderColor: Colors.border,
  },
  tabActive: { backgroundColor: Colors.primaryPale, borderColor: Colors.primary },
  tabEmoji: { fontSize: 16 },
  tabLabel: { fontSize: FontSize.sm, fontWeight: FontWeight.semiBold, color: Colors.textSecondary },
  tabLabelActive: { color: Colors.primary },
  resultsCount: {
    padding: Spacing.base,
    fontSize: FontSize.sm,
    color: Colors.textTertiary,
  },
  listContent: { padding: Spacing.base, paddingTop: 0, paddingBottom: 100 },
  columnWrapper: { gap: Spacing.md },
});
