import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Product } from '../../types';
import { Colors, FontSize, FontWeight, BorderRadius, Spacing, Shadows } from '../../constants';
import { useCartStore } from '../../store/cartStore';

interface ProductCardProps {
  product: Product;
  onPress: () => void;
  variant?: 'default' | 'horizontal' | 'compact';
}

const { width } = Dimensions.get('window');
const CARD_WIDTH = (width - Spacing.base * 2 - Spacing.md) / 2;

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  onPress,
  variant = 'default',
}) => {
  const { addItem, items, updateQuantity } = useCartStore();
  const cartItem = items.find(i => i.product.id === product.id);
  const inCart = !!cartItem;
  const quantity = cartItem ? cartItem.quantity : 0;

  const renderAddButton = (isMini = false) => {
    if (inCart) {
      return (
        <View style={isMini ? styles.qtyContainerMini : styles.qtyContainer}>
          <TouchableOpacity
            style={styles.qtyBtnMini}
            onPress={() => updateQuantity(product.id, quantity - 1)}
          >
            <Ionicons name="remove" size={14} color={Colors.white} />
          </TouchableOpacity>
          <Text style={styles.qtyTextMini}>{quantity}</Text>
          <TouchableOpacity
            style={styles.qtyBtnMini}
            onPress={() => updateQuantity(product.id, quantity + 1)}
          >
            <Ionicons name="add" size={14} color={Colors.white} />
          </TouchableOpacity>
        </View>
      );
    }

    return (
      <TouchableOpacity
        style={isMini ? styles.addBtnMini : styles.addBtn}
        onPress={() => addItem(product)}
        activeOpacity={0.8}
      >
        <Text style={styles.addBtnText}>ADD</Text>
        <Ionicons name="add" size={12} color={Colors.primary} style={{ marginLeft: 2 }} />
      </TouchableOpacity>
    );
  };

  if (variant === 'horizontal') {
    return (
      <TouchableOpacity style={styles.horizontal} onPress={onPress} activeOpacity={0.95}>
        <Image source={{ uri: product.image }} style={styles.horizontalImage} />
        <View style={styles.horizontalContent}>
          <Text style={styles.name} numberOfLines={2}>{product.name}</Text>
          <Text style={styles.unit}>{product.unit}</Text>
          <View style={styles.ratingRow}>
            <Ionicons name="star" size={11} color={Colors.accent} />
            <Text style={styles.rating}>{product.rating} ({product.reviewCount || 0})</Text>
          </View>
          <View style={styles.priceRow}>
            <Text style={styles.price}>₹{product.price}</Text>
            {product.originalPrice && (
              <Text style={styles.originalPrice}>₹{product.originalPrice}</Text>
            )}
          </View>
        </View>
        <View style={{ justifyContent: 'center', paddingRight: Spacing.xs }}>
          {renderAddButton(true)}
        </View>
      </TouchableOpacity>
    );
  }

  return (
    <TouchableOpacity
      style={[styles.card, { width: CARD_WIDTH }]}
      onPress={onPress}
      activeOpacity={0.95}
    >
      <View style={styles.imageContainer}>
        <Image source={{ uri: product.image }} style={styles.image} />
        {product.discount && (
          <View style={styles.discountBadge}>
            <Text style={styles.discountText}>{product.discount}% OFF</Text>
          </View>
        )}
      </View>
      <View style={styles.content}>
        <Text style={styles.name} numberOfLines={2}>{product.name}</Text>
        <Text style={styles.unit}>{product.unit}</Text>
        <View style={styles.ratingRow}>
          <Ionicons name="star" size={10} color={Colors.accent} />
          <Text style={styles.rating}>{product.rating || '4.0'}</Text>
        </View>
        <View style={styles.footer}>
          <View>
            <Text style={styles.price}>₹{product.price}</Text>
            {product.originalPrice && (
              <Text style={styles.originalPrice}>₹{product.originalPrice}</Text>
            )}
          </View>
          {renderAddButton(false)}
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.white,
    borderRadius: BorderRadius.md,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#EEEEEE',
    marginBottom: Spacing.sm,
  },
  imageContainer: {
    position: 'relative',
    backgroundColor: '#FAFAFA',
    alignItems: 'center',
    justifyContent: 'center',
  },
  image: {
    width: '100%',
    height: 105,
    resizeMode: 'contain',
  },
  discountBadge: {
    position: 'absolute',
    top: 4,
    left: 4,
    backgroundColor: Colors.error,
    paddingHorizontal: 4,
    paddingVertical: 1,
    borderRadius: 3,
  },
  discountText: {
    color: Colors.white,
    fontSize: 8,
    fontWeight: FontWeight.bold,
  },
  content: {
    padding: Spacing.sm,
  },
  name: {
    fontSize: 12,
    fontWeight: FontWeight.semiBold,
    color: Colors.textPrimary,
    marginBottom: 1,
    lineHeight: 15,
    height: 30, // static height for 2 lines alignment
  },
  unit: {
    fontSize: 10,
    color: Colors.textTertiary,
    marginBottom: 4,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    marginBottom: 6,
  },
  rating: {
    fontSize: 9,
    color: Colors.textSecondary,
    fontWeight: FontWeight.medium,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 2,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  price: {
    fontSize: 13,
    fontWeight: FontWeight.bold,
    color: Colors.textPrimary,
  },
  originalPrice: {
    fontSize: 9,
    color: Colors.textTertiary,
    textDecorationLine: 'line-through',
  },
  addBtn: {
    width: 60,
    height: 28,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: Colors.primary,
    backgroundColor: Colors.white,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadows.small,
  },
  addBtnMini: {
    width: 54,
    height: 26,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: Colors.primary,
    backgroundColor: Colors.white,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadows.small,
  },
  addBtnText: {
    color: Colors.primary,
    fontWeight: FontWeight.bold,
    fontSize: 11,
  },
  qtyContainer: {
    width: 68,
    height: 28,
    borderRadius: 6,
    backgroundColor: Colors.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 4,
  },
  qtyContainerMini: {
    width: 62,
    height: 26,
    borderRadius: 6,
    backgroundColor: Colors.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 4,
  },
  qtyBtnMini: {
    padding: 3,
    alignItems: 'center',
    justifyContent: 'center',
  },
  qtyTextMini: {
    color: Colors.white,
    fontWeight: FontWeight.bold,
    fontSize: 12,
    minWidth: 14,
    textAlign: 'center',
  },
  // Horizontal
  horizontal: {
    backgroundColor: Colors.white,
    borderRadius: BorderRadius.md,
    flexDirection: 'row',
    padding: Spacing.sm,
    gap: Spacing.sm,
    borderWidth: 1,
    borderColor: '#EEEEEE',
    marginBottom: Spacing.sm,
    alignItems: 'center',
  },
  horizontalImage: {
    width: 64,
    height: 64,
    borderRadius: BorderRadius.sm,
    resizeMode: 'contain',
    backgroundColor: '#FAFAFA',
  },
  horizontalContent: {
    flex: 1,
    gap: 1,
  },
});
