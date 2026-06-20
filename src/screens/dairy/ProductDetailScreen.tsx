import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  FlatList,
  Dimensions,
  Animated,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors, FontSize, FontWeight, Spacing, BorderRadius, Shadows } from '../../constants';
import { Button } from '../../components/common/Button';
import { RatingStars } from '../../components/common/RatingStars';
import { ProductCard } from '../../components/common/ProductCard';
import { getProductById, products } from '../../data/products';
import { useCartStore } from '../../store/cartStore';
import { productsApi } from '../../services/api';
import { Product } from '../../types';
import { Skeleton } from '../../components/common/SkeletonLoader';

const { width } = Dimensions.get('window');

interface Props {
  navigation: any;
  route: any;
}

export const ProductDetailScreen: React.FC<Props> = ({ navigation, route }) => {
  const { productId } = route.params;
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [activeImage, setActiveImage] = useState(0);
  const [wishlist, setWishlist] = useState(false);
  const insets = useSafeAreaInsets();
  const { addItem, items } = useCartStore();
  const scrollY = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    productsApi.get(productId)
      .then((r) => setProduct(r.data))
      .catch(() => {
        // Fallback to static offline data
        const staticProd = getProductById(productId);
        if (staticProd) setProduct(staticProd);
      })
      .finally(() => setLoading(false));
  }, [productId]);

  const handleAddToCart = () => {
    if (!product) return;
    addItem(product, quantity);
    navigation.navigate('Cart');
  };

  const headerOpacity = scrollY.interpolate({
    inputRange: [0, 200],
    outputRange: [0, 1],
    extrapolate: 'clamp',
  });

  if (loading) {
    return (
      <View style={styles.container}>
        {/* Floating Header */}
        <View style={[styles.floatingHeader, { paddingTop: insets.top + 8 }]}>
          <TouchableOpacity style={styles.floatingBtn} onPress={() => navigation.goBack()}>
            <Ionicons name="arrow-back" size={22} color={Colors.textPrimary} />
          </TouchableOpacity>
        </View>

        <ScrollView showsVerticalScrollIndicator={false}>
          <Skeleton width="100%" height={320} borderRadius={0} />
          <View style={[styles.content, { paddingHorizontal: Spacing.base, marginTop: -24 }]}>
            <Skeleton width="30%" height={14} style={{ marginBottom: 12 }} />
            <Skeleton width="80%" height={26} style={{ marginBottom: 12 }} />
            <Skeleton width="20%" height={14} style={{ marginBottom: 12 }} />
            <View style={{ flexDirection: 'row', gap: 12, marginVertical: 12 }}>
              <Skeleton width={80} height={30} borderRadius={15} />
              <Skeleton width={120} height={30} borderRadius={15} />
            </View>
            <View style={styles.divider} />
            <Skeleton width="100%" height={100} style={{ marginVertical: 12 }} />
          </View>
        </ScrollView>
      </View>
    );
  }

  if (!product) return null;

  const cartItem = items.find(i => i.product.id === product.id);
  const images = product.images || [product.image];
  const relatedProducts = products
    .filter(p => p.category === product.category && p.id !== product.id)
    .slice(0, 6);

  return (
    <View style={styles.container}>
      {/* Floating Header */}
      <View style={[styles.floatingHeader, { paddingTop: insets.top + 8 }]}>
        <TouchableOpacity
          style={styles.floatingBtn}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={22} color={Colors.textPrimary} />
        </TouchableOpacity>
        <Animated.Text style={[styles.floatingTitle, { opacity: headerOpacity }]} numberOfLines={1}>
          {product.name}
        </Animated.Text>
        <View style={styles.floatingActions}>
          <TouchableOpacity
            style={styles.floatingBtn}
            onPress={() => setWishlist(!wishlist)}
          >
            <Ionicons
              name={wishlist ? 'heart' : 'heart-outline'}
              size={22}
              color={wishlist ? Colors.error : Colors.textPrimary}
            />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.floatingBtn}
            onPress={() => navigation.navigate('Cart')}
          >
            <Ionicons name="bag-outline" size={22} color={Colors.textPrimary} />
          </TouchableOpacity>
        </View>
      </View>

      <Animated.ScrollView
        showsVerticalScrollIndicator={false}
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { y: scrollY } } }],
          { useNativeDriver: true }
        )}
        scrollEventThrottle={16}
      >
        {/* Image Gallery */}
        <View style={styles.imageGallery}>
          <FlatList
            data={images}
            renderItem={({ item }) => (
              <Image source={{ uri: item }} style={styles.productImage} />
            )}
            keyExtractor={(_, i) => i.toString()}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            onMomentumScrollEnd={e => {
              setActiveImage(Math.round(e.nativeEvent.contentOffset.x / width));
            }}
          />
          {product.discount && (
            <View style={styles.discountBadge}>
              <Text style={styles.discountText}>{product.discount}% OFF</Text>
            </View>
          )}
          <View style={styles.imageDots}>
            {images.map((_, i) => (
              <View
                key={i}
                style={[styles.imageDot, i === activeImage && styles.imageDotActive]}
              />
            ))}
          </View>
        </View>

        <View style={styles.content}>
          {/* Product Info */}
          <View style={styles.infoSection}>
            <View style={styles.brandRow}>
              <Text style={styles.brand}>{product.brand}</Text>
              {product.isFeatured && (
                <View style={styles.featuredBadge}>
                  <Text style={styles.featuredText}>⭐ Featured</Text>
                </View>
              )}
            </View>
            <Text style={styles.productName}>{product.name}</Text>
            <Text style={styles.unit}>{product.unit}</Text>

            <RatingStars rating={product.rating} reviewCount={product.reviewCount} size={14} />

            <View style={styles.priceRow}>
              <Text style={styles.price}>₹{product.price}</Text>
              {product.originalPrice && (
                <>
                  <Text style={styles.originalPrice}>₹{product.originalPrice}</Text>
                  <View style={styles.saveBadge}>
                    <Text style={styles.saveText}>Save ₹{product.originalPrice - product.price}</Text>
                  </View>
                </>
              )}
            </View>

            {/* Quick Info */}
            <View style={styles.quickInfo}>
              <View style={styles.infoChip}>
                <Ionicons name="flash" size={14} color={Colors.primary} />
                <Text style={styles.infoChipText}>Fast Delivery</Text>
              </View>
              <View style={styles.infoChip}>
                <Ionicons name="shield-checkmark" size={14} color={Colors.primary} />
                <Text style={styles.infoChipText}>Verified Quality</Text>
              </View>
              <View style={styles.infoChip}>
                <Ionicons name="refresh" size={14} color={Colors.primary} />
                <Text style={styles.infoChipText}>Easy Returns</Text>
              </View>
            </View>
          </View>

          <View style={styles.divider} />

          {/* Quantity */}
          <View style={styles.quantitySection}>
            <Text style={styles.sectionTitle}>Quantity</Text>
            <View style={styles.quantityControl}>
              <TouchableOpacity
                style={[styles.qtyBtn, quantity <= 1 && styles.qtyBtnDisabled]}
                onPress={() => setQuantity(Math.max(1, quantity - 1))}
              >
                <Ionicons name="remove" size={20} color={quantity <= 1 ? Colors.textTertiary : Colors.primary} />
              </TouchableOpacity>
              <Text style={styles.qtyValue}>{quantity}</Text>
              <TouchableOpacity
                style={styles.qtyBtn}
                onPress={() => setQuantity(quantity + 1)}
              >
                <Ionicons name="add" size={20} color={Colors.primary} />
              </TouchableOpacity>
            </View>
            <Text style={styles.totalPrice}>Total: ₹{product.price * quantity}</Text>
          </View>

          <View style={styles.divider} />

          {/* Description */}
          <View style={styles.descSection}>
            <Text style={styles.sectionTitle}>About this product</Text>
            <Text style={styles.description}>{product.description}</Text>
          </View>

          {/* Nutrition Info */}
          {product.nutritionInfo && (
            <>
              <View style={styles.divider} />
              <View style={styles.nutritionSection}>
                <Text style={styles.sectionTitle}>Nutrition Info (per 100ml)</Text>
                <View style={styles.nutritionGrid}>
                  {[
                    { label: 'Calories', value: `${product.nutritionInfo.calories} kcal` },
                    { label: 'Protein', value: `${product.nutritionInfo.protein}g` },
                    { label: 'Fat', value: `${product.nutritionInfo.fat}g` },
                    { label: 'Carbs', value: `${product.nutritionInfo.carbs}g` },
                  ].map(n => (
                    <View key={n.label} style={styles.nutritionItem}>
                      <Text style={styles.nutritionValue}>{n.value}</Text>
                      <Text style={styles.nutritionLabel}>{n.label}</Text>
                    </View>
                  ))}
                </View>
              </View>
            </>
          )}

          {/* Tags */}
          {product.tags && (
            <View style={styles.tagsSection}>
              {product.tags.map(tag => (
                <View key={tag} style={styles.tag}>
                  <Text style={styles.tagText}>#{tag}</Text>
                </View>
              ))}
            </View>
          )}

          <View style={styles.divider} />

          {/* Related Products */}
          {relatedProducts.length > 0 && (
            <View style={styles.relatedSection}>
              <Text style={styles.sectionTitle}>You might also like</Text>
              <FlatList
                data={relatedProducts}
                renderItem={({ item }) => (
                  <ProductCard
                    product={item}
                    onPress={() => navigation.push('ProductDetail', { productId: item.id })}
                  />
                )}
                keyExtractor={item => item.id}
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{ gap: Spacing.md, paddingHorizontal: 2 }}
              />
            </View>
          )}

          <View style={{ height: Spacing.lg }} />
        </View>
      </Animated.ScrollView>

      {/* Bottom CTA */}
      <View style={[styles.bottomBar, { paddingBottom: insets.bottom || Spacing.base }]}>
        <Button
          title={cartItem ? `In Cart (${cartItem.quantity})` : 'Add to Cart'}
          onPress={() => addItem(product)}
          variant="outline"
          style={styles.addBtn}
        />
        <Button
          title="Buy Now"
          onPress={handleAddToCart}
          gradient
          style={styles.buyBtn}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.white,
  },
  floatingHeader: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 100,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.base,
    paddingBottom: Spacing.md,
  },
  floatingBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.9)',
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadows.small,
  },
  floatingTitle: {
    flex: 1,
    fontSize: FontSize.base,
    fontWeight: FontWeight.semiBold,
    color: Colors.textPrimary,
    textAlign: 'center',
    marginHorizontal: Spacing.sm,
  },
  floatingActions: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  imageGallery: {
    position: 'relative',
  },
  productImage: {
    width,
    height: 320,
    resizeMode: 'cover',
  },
  discountBadge: {
    position: 'absolute',
    top: 60,
    right: Spacing.base,
    backgroundColor: Colors.error,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.md,
  },
  discountText: {
    color: Colors.white,
    fontSize: FontSize.sm,
    fontWeight: FontWeight.bold,
  },
  imageDots: {
    position: 'absolute',
    bottom: Spacing.base,
    flexDirection: 'row',
    alignSelf: 'center',
    gap: 6,
  },
  imageDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: 'rgba(255,255,255,0.5)',
  },
  imageDotActive: {
    width: 18,
    backgroundColor: Colors.white,
  },
  content: {
    backgroundColor: Colors.white,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    marginTop: -24,
    paddingTop: Spacing.xl,
  },
  infoSection: {
    paddingHorizontal: Spacing.base,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    marginBottom: Spacing.sm,
  },
  brand: {
    fontSize: FontSize.sm,
    color: Colors.textTertiary,
    fontWeight: FontWeight.medium,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  featuredBadge: {
    backgroundColor: Colors.accentPale,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: BorderRadius.full,
  },
  featuredText: {
    fontSize: FontSize.xs,
    color: Colors.accent,
    fontWeight: FontWeight.semiBold,
  },
  productName: {
    fontSize: FontSize['2xl'],
    fontWeight: FontWeight.extraBold,
    color: Colors.textPrimary,
    letterSpacing: -0.3,
    marginBottom: Spacing.xs,
    lineHeight: 32,
  },
  unit: {
    fontSize: FontSize.sm,
    color: Colors.textTertiary,
    marginBottom: Spacing.md,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    marginTop: Spacing.md,
    marginBottom: Spacing.md,
  },
  price: {
    fontSize: FontSize['3xl'],
    fontWeight: FontWeight.extraBold,
    color: Colors.textPrimary,
  },
  originalPrice: {
    fontSize: FontSize.lg,
    color: Colors.textTertiary,
    textDecorationLine: 'line-through',
  },
  saveBadge: {
    backgroundColor: Colors.primaryPale,
    paddingHorizontal: Spacing.md,
    paddingVertical: 4,
    borderRadius: BorderRadius.full,
  },
  saveText: {
    fontSize: FontSize.sm,
    color: Colors.primary,
    fontWeight: FontWeight.bold,
  },
  quickInfo: {
    flexDirection: 'row',
    gap: Spacing.sm,
    flexWrap: 'wrap',
  },
  infoChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Colors.primaryPale,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.full,
  },
  infoChipText: {
    fontSize: FontSize.xs,
    color: Colors.primary,
    fontWeight: FontWeight.medium,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.borderLight,
    marginVertical: Spacing.base,
    marginHorizontal: Spacing.base,
  },
  quantitySection: {
    paddingHorizontal: Spacing.base,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sectionTitle: {
    fontSize: FontSize.base,
    fontWeight: FontWeight.bold,
    color: Colors.textPrimary,
  },
  quantityControl: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.base,
    backgroundColor: Colors.background,
    borderRadius: BorderRadius.lg,
    padding: Spacing.xs,
  },
  qtyBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadows.small,
  },
  qtyBtnDisabled: {
    opacity: 0.4,
  },
  qtyValue: {
    fontSize: FontSize.xl,
    fontWeight: FontWeight.bold,
    color: Colors.textPrimary,
    minWidth: 30,
    textAlign: 'center',
  },
  totalPrice: {
    fontSize: FontSize.base,
    fontWeight: FontWeight.bold,
    color: Colors.primary,
  },
  descSection: {
    paddingHorizontal: Spacing.base,
  },
  description: {
    fontSize: FontSize.base,
    color: Colors.textSecondary,
    lineHeight: 24,
    marginTop: Spacing.sm,
  },
  nutritionSection: {
    paddingHorizontal: Spacing.base,
  },
  nutritionGrid: {
    flexDirection: 'row',
    marginTop: Spacing.md,
    gap: Spacing.md,
  },
  nutritionItem: {
    flex: 1,
    backgroundColor: Colors.background,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    alignItems: 'center',
  },
  nutritionValue: {
    fontSize: FontSize.base,
    fontWeight: FontWeight.bold,
    color: Colors.primary,
  },
  nutritionLabel: {
    fontSize: FontSize.xs,
    color: Colors.textTertiary,
    marginTop: 2,
  },
  tagsSection: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
    paddingHorizontal: Spacing.base,
    marginTop: Spacing.base,
  },
  tag: {
    backgroundColor: Colors.secondaryPale,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.full,
  },
  tagText: {
    fontSize: FontSize.xs,
    color: Colors.secondary,
    fontWeight: FontWeight.medium,
  },
  relatedSection: {
    paddingHorizontal: Spacing.base,
  },
  bottomBar: {
    flexDirection: 'row',
    gap: Spacing.md,
    paddingHorizontal: Spacing.base,
    paddingTop: Spacing.base,
    backgroundColor: Colors.white,
    borderTopWidth: 1,
    borderTopColor: Colors.borderLight,
    ...Shadows.large,
  },
  addBtn: {
    flex: 1,
  },
  buyBtn: {
    flex: 1,
  },
});
