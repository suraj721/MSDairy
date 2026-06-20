import React, { useRef, useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  FlatList,
  Dimensions,
  Image,
  Animated,
  RefreshControl,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors, FontSize, FontWeight, Spacing, BorderRadius, Shadows } from '../../constants';
import { ProductCard } from '../../components/common/ProductCard';
import { ProductCardSkeleton } from '../../components/common/SkeletonLoader';
import { Badge } from '../../components/common/Badge';
import { SearchBar } from '../../components/common/SearchBar';
import { banners, categories } from '../../data/products';
import { groomingServices } from '../../data/pets';
import { useCartStore } from '../../store/cartStore';
import { useAuthStore } from '../../store/authStore';
import { productsApi } from '../../services/api';
import { Product } from '../../types';

const { width } = Dimensions.get('window');
const BANNER_WIDTH = width - Spacing.base * 2;
const CARD_WIDTH = (width - Spacing.base * 2 - Spacing.md) / 2;

interface Props {
  navigation: any;
}

export const HomeScreen: React.FC<Props> = ({ navigation }) => {
  const insets = useSafeAreaInsets();
  const { getTotalItems } = useCartStore();
  const { user } = useAuthStore();
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [activeBanner, setActiveBanner] = useState(0);
  const [featuredProducts, setFeaturedProducts] = useState<Product[]>([]);
  const [popularProducts, setPopularProducts] = useState<Product[]>([]);
  const [dairyProducts, setDairyProducts] = useState<Product[]>([]);
  const scrollY = useRef(new Animated.Value(0)).current;

  const cartCount = getTotalItems();

  const loadProducts = async () => {
    try {
      const { data } = await productsApi.list();
      const products: Product[] = data;
      setFeaturedProducts(products.filter((p: Product) => p.isFeatured).slice(0, 6));
      setPopularProducts(products.filter((p: Product) => p.isPopular || p.rating >= 4.5).slice(0, 6));
      const dairyCats = ['milk', 'curd', 'paneer', 'ghee', 'butter', 'cheese'];
      setDairyProducts(products.filter((p: Product) => dairyCats.includes(p.category || '')).slice(0, 8));
    } catch {
      // keep empty — no crash
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadProducts(); }, []);

  const headerBg = scrollY.interpolate({
    inputRange: [0, 80],
    outputRange: ['transparent', Colors.white],
    extrapolate: 'clamp',
  });

  const onRefresh = async () => {
    setRefreshing(true);
    await loadProducts();
    setRefreshing(false);
  };

  const renderBanner = ({ item, index }: any) => (
    <TouchableOpacity
      style={[styles.banner, { width: BANNER_WIDTH }]}
      onPress={() => navigation.navigate('ProductList', { category: item.ctaLink, title: item.title })}
      activeOpacity={0.95}
    >
      <Image source={{ uri: item.image }} style={styles.bannerImage} />
      <LinearGradient
        colors={['transparent', 'rgba(0,0,0,0.65)']}
        style={styles.bannerOverlay}
      >
        <View style={styles.bannerContent}>
          <Text style={styles.bannerTitle}>{item.title}</Text>
          <Text style={styles.bannerSubtitle}>{item.subtitle}</Text>
          <View style={styles.bannerCta}>
            <Text style={styles.bannerCtaText}>{item.ctaText}</Text>
            <Ionicons name="arrow-forward" size={14} color={Colors.white} />
          </View>
        </View>
      </LinearGradient>
    </TouchableOpacity>
  );

  const renderCategory = ({ item }: any) => (
    <TouchableOpacity
      style={styles.categoryItem}
      onPress={() => {
        if (item.route === 'grooming') navigation.navigate('Grooming');
        else if (item.route === 'adoption') navigation.navigate('PetAdoption');
        else if (item.route === 'vet') navigation.navigate('VetList');
        else if (item.route === 'pet-food') navigation.navigate('PetShop');
        else navigation.navigate('ProductList', { category: item.route, title: item.name });
      }}
      activeOpacity={0.8}
    >
      <View style={[styles.categoryCircle, { backgroundColor: item.color }]}>
        <Text style={styles.categoryEmoji}>{item.icon}</Text>
      </View>
      <Text style={styles.categoryName}>{item.name}</Text>
    </TouchableOpacity>
  );

  const renderGroomingCard = ({ item }: any) => (
    <TouchableOpacity
      style={styles.groomingCard}
      onPress={() => navigation.navigate('GroomingBooking', { serviceId: item.id })}
      activeOpacity={0.9}
    >
      <Image source={{ uri: item.image }} style={styles.groomingImage} />
      <LinearGradient colors={['transparent', 'rgba(0,0,0,0.7)']} style={styles.groomingOverlay}>
        <Text style={styles.groomingName}>{item.name}</Text>
        <Text style={styles.groomingPrice}>From ₹{item.price}</Text>
      </LinearGradient>
    </TouchableOpacity>
  );

  const SectionHeader = ({ title, onSeeAll }: { title: string; onSeeAll?: () => void }) => (
    <View style={styles.sectionHeader}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {onSeeAll && (
        <TouchableOpacity onPress={onSeeAll} style={styles.seeAllBtn}>
          <Text style={styles.seeAllText}>See All</Text>
          <Ionicons name="chevron-forward" size={14} color={Colors.primary} />
        </TouchableOpacity>
      )}
    </View>
  );

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />

      {/* Sticky Header */}
      <Animated.View style={[styles.header, { paddingTop: insets.top + 8, backgroundColor: headerBg }]}>
        <View style={styles.headerContent}>
          <TouchableOpacity onPress={() => navigation.navigate('Profile')}>
            <View style={styles.locationRow}>
              <Ionicons name="location" size={16} color={Colors.primary} />
              <Text style={styles.locationText}>
                {user?.addresses[0]?.city || 'Mumbai'}, {user?.addresses[0]?.state || 'MH'}
              </Text>
              <Ionicons name="chevron-down" size={14} color={Colors.textSecondary} />
            </View>
            <Text style={styles.addressText} numberOfLines={1}>
              {user?.addresses[0]?.line1 || 'Select delivery address'}
            </Text>
          </TouchableOpacity>

          <View style={styles.headerActions}>
            <TouchableOpacity
              style={styles.iconBtn}
              onPress={() => navigation.navigate('Notifications')}
            >
              <Ionicons name="notifications-outline" size={22} color={Colors.textPrimary} />
              <Badge count={3} />
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.iconBtn}
              onPress={() => navigation.navigate('Cart')}
            >
              <Ionicons name="bag-outline" size={22} color={Colors.textPrimary} />
              <Badge count={cartCount} />
            </TouchableOpacity>
          </View>
        </View>
      </Animated.View>

      <Animated.ScrollView
        contentContainerStyle={{ paddingTop: insets.top + 70 }}
        showsVerticalScrollIndicator={false}
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { y: scrollY } } }],
          { useNativeDriver: false }
        )}
        scrollEventThrottle={16}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.primary} />
        }
      >
        {/* Hero greeting */}
        <LinearGradient colors={['#F0FFF4', Colors.white]} style={styles.greeting}>
          <View style={styles.greetingLeft}>
            <Text style={styles.greetingHi}>
              Hey {user?.name?.split(' ')[0] || 'there'} 👋
            </Text>
            <Text style={styles.greetingText}>What would you like today?</Text>
          </View>
          <View style={styles.offerPill}>
            <Text style={styles.offerText}>🎉 5% OFF on ₹1000+</Text>
          </View>
        </LinearGradient>

        {/* Search */}
        <View style={styles.searchSection}>
          <SearchBar
            value=""
            onChangeText={() => {}}
            editable={false}
            onPress={() => navigation.navigate('Search')}
            placeholder="Search milk, paneer, ghee, dog food..."
          />
        </View>

        {/* Banner Carousel */}
        <View style={styles.bannerSection}>
          <FlatList
            data={banners}
            renderItem={renderBanner}
            keyExtractor={item => item.id}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal: Spacing.base, gap: Spacing.base }}
            snapToInterval={BANNER_WIDTH + Spacing.base}
            decelerationRate="fast"
            onMomentumScrollEnd={e => {
              const idx = Math.round(e.nativeEvent.contentOffset.x / (BANNER_WIDTH + Spacing.base));
              setActiveBanner(idx);
            }}
          />
          <View style={styles.bannerDots}>
            {banners.map((_, i) => (
              <View
                key={i}
                style={[styles.bannerDot, i === activeBanner && styles.bannerDotActive]}
              />
            ))}
          </View>
        </View>

        {/* Categories */}
        <View style={styles.section}>
          <SectionHeader title="Categories" />
          <FlatList
            data={categories}
            renderItem={renderCategory}
            keyExtractor={item => item.id}
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal: Spacing.base, gap: Spacing.md }}
          />
        </View>

        {/* Offers Banner */}
        <View style={styles.offersBanner}>
          <LinearGradient
            colors={['#F5A623', '#FF6B35']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.offerBannerInner}
          >
            <View>
              <Text style={styles.offerBannerTitle}>🎁 Daily Milk Subscription</Text>
              <Text style={styles.offerBannerText}>Save up to 20% on daily delivery</Text>
            </View>
            <TouchableOpacity
              style={styles.offerBannerBtn}
              onPress={() => navigation.navigate('ProductList', { category: 'milk', title: 'Fresh Milk' })}
            >
              <Text style={styles.offerBannerBtnText}>Subscribe</Text>
            </TouchableOpacity>
          </LinearGradient>
        </View>

        {/* Featured Products */}
        <View style={styles.section}>
          <SectionHeader
            title="Featured Products"
            onSeeAll={() => navigation.navigate('ProductList', { title: 'All Products' })}
          />
          {loading ? (
            <FlatList
              data={[1, 2, 3]}
              renderItem={() => (
                <View style={{ width: CARD_WIDTH }}>
                  <ProductCardSkeleton />
                </View>
              )}
              keyExtractor={item => String(item)}
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ paddingHorizontal: Spacing.base, gap: Spacing.md }}
            />
          ) : (
            <FlatList
              data={featuredProducts}
              renderItem={({ item }) => (
                <ProductCard
                  product={item}
                  onPress={() => navigation.navigate('ProductDetail', { productId: item.id })}
                />
              )}
              keyExtractor={item => item.id}
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ paddingHorizontal: Spacing.base, gap: Spacing.md }}
            />
          )}
        </View>

        {/* Dairy Products Shelf (Blinkit style) */}
        <View style={styles.section}>
          <SectionHeader
            title="Fresh Dairy & Milk"
            onSeeAll={() => navigation.navigate('ProductList', { category: 'milk', title: 'Fresh Dairy' })}
          />
          {loading ? (
            <FlatList
              data={[1, 2, 3]}
              renderItem={() => (
                <View style={{ width: CARD_WIDTH }}>
                  <ProductCardSkeleton />
                </View>
              )}
              keyExtractor={item => String(item)}
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ paddingHorizontal: Spacing.base, gap: Spacing.md }}
            />
          ) : (
            <FlatList
              data={dairyProducts}
              renderItem={({ item }) => (
                <ProductCard
                  product={item}
                  onPress={() => navigation.navigate('ProductDetail', { productId: item.id })}
                />
              )}
              keyExtractor={item => item.id}
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ paddingHorizontal: Spacing.base, gap: Spacing.md }}
            />
          )}
        </View>

        {/* Pet Services */}
        <View style={styles.section}>
          <SectionHeader title="Pet Services" />
          <View style={styles.petServicesGrid}>
            {[
              { name: 'Pet Shop', icon: '🐾', desc: '200+ products', color: '#E8F5E9', nav: 'PetShop' },
              { name: 'Grooming', icon: '✂️', desc: 'Book a session', color: '#E3F2FD', nav: 'Grooming' },
              { name: 'Adoption', icon: '🐶', desc: 'Find a buddy', color: '#FFF8E1', nav: 'PetAdoption' },
              { name: 'Vet Care', icon: '🩺', desc: 'Consult a vet', color: '#FCE4EC', nav: 'VetList' },
            ].map(service => (
              <TouchableOpacity
                key={service.nav}
                style={[styles.petServiceCard, { backgroundColor: service.color }]}
                onPress={() => navigation.navigate(service.nav)}
                activeOpacity={0.85}
              >
                <Text style={styles.petServiceIcon}>{service.icon}</Text>
                <Text style={styles.petServiceName}>{service.name}</Text>
                <Text style={styles.petServiceDesc}>{service.desc}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Grooming Services Carousel */}
        <View style={styles.section}>
          <SectionHeader
            title="Book Grooming"
            onSeeAll={() => navigation.navigate('Grooming')}
          />
          <FlatList
            data={groomingServices.slice(0, 4)}
            renderItem={renderGroomingCard}
            keyExtractor={item => item.id}
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal: Spacing.base, gap: Spacing.md }}
          />
        </View>

        {/* Popular Products */}
        <View style={styles.section}>
          <SectionHeader
            title="Popular Products"
            onSeeAll={() => navigation.navigate('ProductList', { title: 'Popular Products' })}
          />
          {loading ? (
            <FlatList
              data={[1, 2, 3]}
              renderItem={() => (
                <View style={{ width: CARD_WIDTH }}>
                  <ProductCardSkeleton />
                </View>
              )}
              keyExtractor={item => String(item)}
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ paddingHorizontal: Spacing.base, gap: Spacing.md }}
            />
          ) : (
            <FlatList
              data={popularProducts}
              renderItem={({ item }) => (
                <ProductCard
                  product={item}
                  onPress={() => navigation.navigate('ProductDetail', { productId: item.id })}
                />
              )}
              keyExtractor={item => item.id}
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ paddingHorizontal: Spacing.base, gap: Spacing.md }}
            />
          )}
        </View>

        {/* Brand Values */}
        <View style={styles.valuesSection}>
          <Text style={styles.valuesSectionTitle}>Why MS Dairy?</Text>
          <View style={styles.valuesGrid}>
            {[
              { icon: '🌿', title: '100% Natural', desc: 'No preservatives' },
              { icon: '🚚', title: 'Fast Delivery', desc: '30 min delivery' },
              { icon: '❄️', title: 'Farm Fresh', desc: 'Direct from farm' },
              { icon: '⭐', title: 'Premium Quality', desc: 'Lab tested' },
            ].map(v => (
              <View key={v.title} style={styles.valueCard}>
                <Text style={styles.valueIcon}>{v.icon}</Text>
                <Text style={styles.valueTitle}>{v.title}</Text>
                <Text style={styles.valueDesc}>{v.desc}</Text>
              </View>
            ))}
          </View>
        </View>

        <View style={{ height: 100 }} />
      </Animated.ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 100,
    paddingBottom: Spacing.md,
    paddingHorizontal: Spacing.base,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  locationText: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.bold,
    color: Colors.textPrimary,
  },
  addressText: {
    fontSize: FontSize.xs,
    color: Colors.textTertiary,
    maxWidth: 180,
  },
  headerActions: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadows.small,
  },
  greeting: {
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.base,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  greetingLeft: {},
  greetingHi: {
    fontSize: FontSize.xl,
    fontWeight: FontWeight.bold,
    color: Colors.textPrimary,
  },
  greetingText: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  offerPill: {
    backgroundColor: Colors.accentPale,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.full,
    borderWidth: 1,
    borderColor: Colors.accentLight,
  },
  offerText: {
    fontSize: FontSize.xs,
    color: Colors.accent,
    fontWeight: FontWeight.semiBold,
  },
  searchSection: {
    paddingHorizontal: Spacing.base,
    paddingBottom: Spacing.base,
  },
  bannerSection: {
    marginBottom: Spacing.base,
  },
  banner: {
    height: 135,
    borderRadius: BorderRadius.xl,
    overflow: 'hidden',
  },
  bannerImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  bannerOverlay: {
    ...StyleSheet.absoluteFill,
    justifyContent: 'flex-end',
    padding: Spacing.base,
  },
  bannerContent: {},
  bannerTitle: {
    fontSize: FontSize.xl,
    fontWeight: FontWeight.extraBold,
    color: Colors.white,
    letterSpacing: -0.3,
  },
  bannerSubtitle: {
    fontSize: FontSize.sm,
    color: 'rgba(255,255,255,0.85)',
    marginBottom: Spacing.sm,
  },
  bannerCta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(255,255,255,0.25)',
    alignSelf: 'flex-start',
    paddingHorizontal: Spacing.md,
    paddingVertical: 6,
    borderRadius: BorderRadius.full,
  },
  bannerCtaText: {
    fontSize: FontSize.sm,
    color: Colors.white,
    fontWeight: FontWeight.semiBold,
  },
  bannerDots: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 6,
    marginTop: Spacing.md,
  },
  bannerDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.border,
  },
  bannerDotActive: {
    width: 20,
    backgroundColor: Colors.primary,
  },
  section: {
    marginBottom: Spacing.xl,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.base,
    marginBottom: Spacing.md,
  },
  sectionTitle: {
    fontSize: FontSize.lg,
    fontWeight: FontWeight.bold,
    color: Colors.textPrimary,
  },
  seeAllBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  seeAllText: {
    fontSize: FontSize.sm,
    color: Colors.primary,
    fontWeight: FontWeight.semiBold,
  },
  categoryItem: {
    alignItems: 'center',
    gap: Spacing.sm,
  },
  categoryCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  categoryEmoji: {
    fontSize: 28,
  },
  categoryName: {
    fontSize: FontSize.xs,
    fontWeight: FontWeight.semiBold,
    color: Colors.textPrimary,
    textAlign: 'center',
  },
  offersBanner: {
    paddingHorizontal: Spacing.base,
    marginBottom: Spacing.xl,
  },
  offerBannerInner: {
    borderRadius: BorderRadius.xl,
    padding: Spacing.base,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  offerBannerTitle: {
    fontSize: FontSize.base,
    fontWeight: FontWeight.bold,
    color: Colors.white,
    marginBottom: 4,
  },
  offerBannerText: {
    fontSize: FontSize.sm,
    color: 'rgba(255,255,255,0.85)',
  },
  offerBannerBtn: {
    backgroundColor: Colors.white,
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.lg,
  },
  offerBannerBtnText: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.bold,
    color: Colors.accent,
  },
  quickAccessSection: {
    marginBottom: Spacing.xl,
  },
  quickAccessGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: Spacing.base,
    gap: Spacing.md,
  },
  quickItem: {
    width: (width - Spacing.base * 2 - Spacing.md * 3) / 4,
    aspectRatio: 1,
    borderRadius: BorderRadius.xl,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  quickEmoji: {
    fontSize: 28,
  },
  quickName: {
    fontSize: FontSize.xs,
    fontWeight: FontWeight.semiBold,
    color: Colors.textPrimary,
  },
  petServicesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: Spacing.base,
    gap: Spacing.md,
  },
  petServiceCard: {
    width: (width - Spacing.base * 2 - Spacing.md) / 2,
    borderRadius: BorderRadius.xl,
    padding: Spacing.base,
    gap: 4,
  },
  petServiceIcon: {
    fontSize: 32,
    marginBottom: 4,
  },
  petServiceName: {
    fontSize: FontSize.base,
    fontWeight: FontWeight.bold,
    color: Colors.textPrimary,
  },
  petServiceDesc: {
    fontSize: FontSize.xs,
    color: Colors.textSecondary,
  },
  groomingCard: {
    width: 160,
    height: 120,
    borderRadius: BorderRadius.xl,
    overflow: 'hidden',
  },
  groomingImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  groomingOverlay: {
    ...StyleSheet.absoluteFill,
    justifyContent: 'flex-end',
    padding: Spacing.md,
  },
  groomingName: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.bold,
    color: Colors.white,
    lineHeight: 18,
  },
  groomingPrice: {
    fontSize: FontSize.xs,
    color: 'rgba(255,255,255,0.85)',
  },
  valuesSection: {
    paddingHorizontal: Spacing.base,
    marginBottom: Spacing.xl,
  },
  valuesSectionTitle: {
    fontSize: FontSize.lg,
    fontWeight: FontWeight.bold,
    color: Colors.textPrimary,
    marginBottom: Spacing.md,
  },
  valuesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.md,
  },
  valueCard: {
    width: (width - Spacing.base * 2 - Spacing.md) / 2,
    backgroundColor: Colors.white,
    borderRadius: BorderRadius.xl,
    padding: Spacing.base,
    ...Shadows.small,
  },
  valueIcon: {
    fontSize: 28,
    marginBottom: Spacing.sm,
  },
  valueTitle: {
    fontSize: FontSize.base,
    fontWeight: FontWeight.bold,
    color: Colors.textPrimary,
    marginBottom: 2,
  },
  valueDesc: {
    fontSize: FontSize.xs,
    color: Colors.textSecondary,
  },
});
