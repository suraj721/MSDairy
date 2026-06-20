import React, { useState, useMemo, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Dimensions,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Colors, FontSize, FontWeight, Spacing, BorderRadius, Shadows } from '../../constants';
import { Header } from '../../components/common/Header';
import { ProductCard } from '../../components/common/ProductCard';
import { SearchBar } from '../../components/common/SearchBar';
import { EmptyState } from '../../components/common/EmptyState';
import { products } from '../../data/products';
import { Badge } from '../../components/common/Badge';
import { useCartStore } from '../../store/cartStore';
import { productsApi } from '../../services/api';
import { Product } from '../../types';
import { Skeleton, ProductCardSkeleton } from '../../components/common/SkeletonLoader';

const { width } = Dimensions.get('window');
const CARD_WIDTH = (width - Spacing.base * 2 - Spacing.md) / 2;

const SORT_OPTIONS = ['Relevance', 'Price: Low to High', 'Price: High to Low', 'Rating', 'Discount'];

interface Props {
  navigation: any;
  route: any;
}

export const ProductListScreen: React.FC<Props> = ({ navigation, route }) => {
  const { category, title } = route.params || {};
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('Relevance');
  const [showSort, setShowSort] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const { getTotalItems } = useCartStore();
  const cartCount = getTotalItems();

  const [productsList, setProductsList] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadProducts = async () => {
    try {
      const { data } = await productsApi.list();
      setProductsList(data);
    } catch {
      // Offline fallback
      setProductsList(products);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProducts();
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadProducts();
    setRefreshing(false);
  };

  const filteredProducts = useMemo(() => {
    let result = productsList;
    if (category) {
      result = result.filter(p =>
        p.category === category || p.subCategory === category
      );
    }
    if (search) {
      result = result.filter(p =>
        p.name.toLowerCase().includes(search.toLowerCase()) ||
        p.description.toLowerCase().includes(search.toLowerCase())
      );
    }
    switch (sortBy) {
      case 'Price: Low to High': return [...result].sort((a, b) => a.price - b.price);
      case 'Price: High to Low': return [...result].sort((a, b) => b.price - a.price);
      case 'Rating': return [...result].sort((a, b) => b.rating - a.rating);
      case 'Discount': return [...result].sort((a, b) => (b.discount || 0) - (a.discount || 0));
      default: return result;
    }
  }, [productsList, category, search, sortBy]);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <Header
        title={title || 'Products'}
        onBack={() => navigation.goBack()}
        rightComponent={
          <TouchableOpacity
            style={styles.cartBtn}
            onPress={() => navigation.navigate('Cart')}
          >
            <Ionicons name="bag-outline" size={22} color={Colors.textPrimary} />
            <Badge count={cartCount} />
          </TouchableOpacity>
        }
      />

      {/* Search & Controls */}
      <View style={styles.controls}>
        <SearchBar
          value={search}
          onChangeText={setSearch}
          placeholder="Search in this category..."
          onClear={() => setSearch('')}
        />
        <View style={styles.filterRow}>
          <TouchableOpacity
            style={styles.sortBtn}
            onPress={() => setShowSort(!showSort)}
          >
            <Ionicons name="funnel-outline" size={16} color={Colors.textSecondary} />
            <Text style={styles.sortText}>{sortBy === 'Relevance' ? 'Sort' : sortBy}</Text>
            <Ionicons
              name={showSort ? 'chevron-up' : 'chevron-down'}
              size={14}
              color={Colors.textSecondary}
            />
          </TouchableOpacity>
          <Text style={styles.countText}>{loading ? '...' : filteredProducts.length} items</Text>
          <View style={styles.viewToggle}>
            <TouchableOpacity
              onPress={() => setViewMode('grid')}
              style={[styles.viewBtn, viewMode === 'grid' && styles.viewBtnActive]}
            >
              <Ionicons
                name="grid-outline"
                size={18}
                color={viewMode === 'grid' ? Colors.primary : Colors.textTertiary}
              />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => setViewMode('list')}
              style={[styles.viewBtn, viewMode === 'list' && styles.viewBtnActive]}
            >
              <Ionicons
                name="list-outline"
                size={18}
                color={viewMode === 'list' ? Colors.primary : Colors.textTertiary}
              />
            </TouchableOpacity>
          </View>
        </View>

        {/* Sort Dropdown */}
        {showSort && (
          <View style={styles.sortDropdown}>
            {SORT_OPTIONS.map(opt => (
              <TouchableOpacity
                key={opt}
                style={[styles.sortOption, sortBy === opt && styles.sortOptionActive]}
                onPress={() => { setSortBy(opt); setShowSort(false); }}
              >
                <Text style={[styles.sortOptionText, sortBy === opt && styles.sortOptionTextActive]}>
                  {opt}
                </Text>
                {sortBy === opt && <Ionicons name="checkmark" size={16} color={Colors.primary} />}
              </TouchableOpacity>
            ))}
          </View>
        )}
      </View>

      {loading ? (
        viewMode === 'grid' ? (
          <FlatList
            data={[1, 2, 3, 4]}
            renderItem={() => (
              <View style={{ width: CARD_WIDTH }}>
                <ProductCardSkeleton />
              </View>
            )}
            keyExtractor={item => String(item)}
            numColumns={2}
            contentContainerStyle={styles.gridContent}
            columnWrapperStyle={styles.columnWrapper}
            showsVerticalScrollIndicator={false}
          />
        ) : (
          <FlatList
            data={[1, 2, 3, 4]}
            renderItem={() => (
              <View style={styles.horizontalSkeleton}>
                <Skeleton width={80} height={80} borderRadius={BorderRadius.md} />
                <View style={{ flex: 1, gap: 6 }}>
                  <Skeleton width="85%" height={16} />
                  <Skeleton width="40%" height={12} />
                  <Skeleton width="55%" height={14} style={{ marginTop: 6 }} />
                </View>
              </View>
            )}
            keyExtractor={item => String(item)}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
          />
        )
      ) : filteredProducts.length === 0 ? (
        <EmptyState
          icon="search-outline"
          title="No products found"
          subtitle="Try adjusting your search or filter"
          actionText="Clear Search"
          onAction={() => setSearch('')}
        />
      ) : viewMode === 'grid' ? (
        <FlatList
          data={filteredProducts}
          renderItem={({ item }) => (
            <ProductCard
              product={item}
              onPress={() => navigation.navigate('ProductDetail', { productId: item.id })}
            />
          )}
          keyExtractor={item => item.id}
          numColumns={2}
          contentContainerStyle={styles.gridContent}
          columnWrapperStyle={styles.columnWrapper}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.primary} />
          }
        />
      ) : (
        <FlatList
          data={filteredProducts}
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
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.primary} />
          }
        />
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  cartBtn: {
    position: 'relative',
  },
  controls: {
    paddingHorizontal: Spacing.base,
    paddingBottom: Spacing.md,
    backgroundColor: Colors.white,
    gap: Spacing.md,
    zIndex: 10,
  },
  filterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  sortBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    backgroundColor: Colors.background,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  sortText: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    fontWeight: FontWeight.medium,
    maxWidth: 120,
  },
  countText: {
    flex: 1,
    fontSize: FontSize.sm,
    color: Colors.textTertiary,
    textAlign: 'center',
  },
  viewToggle: {
    flexDirection: 'row',
    backgroundColor: Colors.background,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    overflow: 'hidden',
  },
  viewBtn: {
    padding: Spacing.sm,
  },
  viewBtnActive: {
    backgroundColor: Colors.primaryPale,
  },
  sortDropdown: {
    backgroundColor: Colors.white,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    overflow: 'hidden',
    ...Shadows.medium,
  },
  sortOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  sortOptionActive: {
    backgroundColor: Colors.primaryPale,
  },
  sortOptionText: {
    fontSize: FontSize.base,
    color: Colors.textSecondary,
  },
  sortOptionTextActive: {
    color: Colors.primary,
    fontWeight: FontWeight.semiBold,
  },
  gridContent: {
    padding: Spacing.base,
    paddingBottom: 100,
  },
  columnWrapper: {
    gap: Spacing.md,
  },
  listContent: {
    padding: Spacing.base,
    paddingBottom: 100,
  },
  horizontalSkeleton: {
    backgroundColor: Colors.white,
    borderRadius: BorderRadius.lg,
    flexDirection: 'row',
    padding: Spacing.md,
    gap: Spacing.md,
    marginBottom: Spacing.md,
    alignItems: 'center',
    ...Shadows.small,
  },
});
