import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Colors, FontSize, FontWeight, Spacing, BorderRadius, Shadows } from '../../constants';
import { Header } from '../../components/common/Header';
import { Button } from '../../components/common/Button';
import { EmptyState } from '../../components/common/EmptyState';
import { useCartStore } from '../../store/cartStore';

interface Props {
  navigation: any;
}

export const CartScreen: React.FC<Props> = ({ navigation }) => {
  const { items, updateQuantity, removeItem, getTotalAmount, getDeliveryFee, getDiscount, clearCart } = useCartStore();

  const subtotal = getTotalAmount();
  const deliveryFee = getDeliveryFee();
  const discount = getDiscount();
  const total = subtotal + deliveryFee - discount;

  const handleRemove = (productId: string, name: string) => {
    Alert.alert('Remove Item', `Remove ${name} from cart?`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Remove', style: 'destructive', onPress: () => removeItem(productId) },
    ]);
  };

  if (items.length === 0) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <Header title="My Cart" onBack={() => navigation.goBack()} />
        <EmptyState
          icon="bag-outline"
          title="Your cart is empty"
          subtitle="Add some products to get started with your order"
          actionText="Start Shopping"
          onAction={() => navigation.navigate('HomeTab')}
        />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <Header
        title={`My Cart (${items.length})`}
        onBack={() => navigation.goBack()}
        rightComponent={
          <TouchableOpacity onPress={() => clearCart()}>
            <Text style={styles.clearText}>Clear All</Text>
          </TouchableOpacity>
        }
      />

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: Spacing.lg }}>
        {/* Items */}
        <View style={styles.itemsSection}>
          {items.map(item => (
            <View key={item.product.id} style={styles.cartItem}>
              <Image source={{ uri: item.product.image }} style={styles.itemImage} />
              <View style={styles.itemInfo}>
                <Text style={styles.itemName} numberOfLines={2}>{item.product.name}</Text>
                <Text style={styles.itemUnit}>{item.product.unit}</Text>
                <Text style={styles.itemPrice}>₹{item.product.price}</Text>
              </View>
              <View style={styles.itemActions}>
                <TouchableOpacity
                  onPress={() => handleRemove(item.product.id, item.product.name)}
                  style={styles.deleteBtn}
                >
                  <Ionicons name="trash-outline" size={16} color={Colors.error} />
                </TouchableOpacity>
                <View style={styles.qtyControl}>
                  <TouchableOpacity
                    style={styles.qtyBtn}
                    onPress={() => updateQuantity(item.product.id, item.quantity - 1)}
                  >
                    <Ionicons name="remove" size={16} color={Colors.primary} />
                  </TouchableOpacity>
                  <Text style={styles.qtyText}>{item.quantity}</Text>
                  <TouchableOpacity
                    style={styles.qtyBtn}
                    onPress={() => updateQuantity(item.product.id, item.quantity + 1)}
                  >
                    <Ionicons name="add" size={16} color={Colors.primary} />
                  </TouchableOpacity>
                </View>
                <Text style={styles.itemTotal}>₹{item.product.price * item.quantity}</Text>
              </View>
            </View>
          ))}
        </View>

        {/* Offer Banner */}
        {deliveryFee === 0 && (
          <View style={styles.freeDeliveryBanner}>
            <Ionicons name="checkmark-circle" size={20} color={Colors.success} />
            <Text style={styles.freeDeliveryText}>🎉 You got FREE delivery on this order!</Text>
          </View>
        )}
        {deliveryFee > 0 && (
          <View style={styles.deliveryHint}>
            <Text style={styles.deliveryHintText}>
              Add ₹{500 - subtotal} more to get FREE delivery
            </Text>
          </View>
        )}

        {/* Promo Code */}
        <View style={styles.promoSection}>
          <View style={styles.promoInput}>
            <Ionicons name="pricetag-outline" size={20} color={Colors.textTertiary} />
            <Text style={styles.promoPlaceholder}>Add promo code</Text>
          </View>
          <TouchableOpacity style={styles.promoApplyBtn}>
            <Text style={styles.promoApplyText}>Apply</Text>
          </TouchableOpacity>
        </View>

        {/* Bill Summary */}
        <View style={styles.billSection}>
          <Text style={styles.billTitle}>Bill Summary</Text>
          <View style={styles.billRow}>
            <Text style={styles.billLabel}>Subtotal ({items.length} items)</Text>
            <Text style={styles.billValue}>₹{subtotal}</Text>
          </View>
          <View style={styles.billRow}>
            <Text style={styles.billLabel}>Delivery Fee</Text>
            <Text style={[styles.billValue, deliveryFee === 0 && styles.freeText]}>
              {deliveryFee === 0 ? 'FREE' : `₹${deliveryFee}`}
            </Text>
          </View>
          {discount > 0 && (
            <View style={styles.billRow}>
              <Text style={styles.billLabel}>Discount (5% on ₹1000+)</Text>
              <Text style={[styles.billValue, styles.discountText]}>-₹{discount}</Text>
            </View>
          )}
          <View style={styles.billDivider} />
          <View style={styles.billRow}>
            <Text style={styles.totalLabel}>Total Amount</Text>
            <Text style={styles.totalValue}>₹{total}</Text>
          </View>
          {discount > 0 && (
            <Text style={styles.savingText}>🎉 You save ₹{discount} on this order!</Text>
          )}
        </View>

        {/* Delivery Info */}
        <View style={styles.deliveryInfo}>
          {[
            { icon: 'flash', text: 'Express delivery in 30-45 minutes' },
            { icon: 'shield-checkmark', text: '100% quality guaranteed' },
            { icon: 'refresh', text: 'Easy returns within 24 hours' },
          ].map(info => (
            <View key={info.text} style={styles.infoRow}>
              <Ionicons name={info.icon as any} size={16} color={Colors.primary} />
              <Text style={styles.infoText}>{info.text}</Text>
            </View>
          ))}
        </View>
      </ScrollView>

      {/* Checkout Bar */}
      <View style={styles.checkoutBar}>
        <View style={styles.checkoutTotal}>
          <Text style={styles.checkoutLabel}>Total</Text>
          <Text style={styles.checkoutAmount}>₹{total}</Text>
        </View>
        <Button
          title="Proceed to Checkout"
          onPress={() => navigation.navigate('Checkout')}
          gradient
          style={styles.checkoutBtn}
        />
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  clearText: { fontSize: FontSize.sm, color: Colors.error, fontWeight: FontWeight.semiBold },
  itemsSection: {
    backgroundColor: Colors.white,
    margin: Spacing.base,
    borderRadius: BorderRadius.xl,
    overflow: 'hidden',
    ...Shadows.small,
  },
  cartItem: {
    flexDirection: 'row',
    padding: Spacing.base,
    gap: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
    alignItems: 'center',
  },
  itemImage: {
    width: 70,
    height: 70,
    borderRadius: BorderRadius.md,
    resizeMode: 'cover',
  },
  itemInfo: { flex: 1 },
  itemName: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.semiBold,
    color: Colors.textPrimary,
    lineHeight: 18,
  },
  itemUnit: { fontSize: FontSize.xs, color: Colors.textTertiary, marginTop: 2 },
  itemPrice: { fontSize: FontSize.base, fontWeight: FontWeight.bold, color: Colors.primary, marginTop: 4 },
  itemActions: { alignItems: 'flex-end', gap: Spacing.sm },
  deleteBtn: { padding: 4 },
  qtyControl: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.background,
    borderRadius: BorderRadius.lg,
    padding: 4,
  },
  qtyBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: Colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadows.small,
  },
  qtyText: { fontSize: FontSize.base, fontWeight: FontWeight.bold, color: Colors.textPrimary, minWidth: 20, textAlign: 'center' },
  itemTotal: { fontSize: FontSize.base, fontWeight: FontWeight.bold, color: Colors.textPrimary },
  freeDeliveryBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: '#E8F5E9',
    marginHorizontal: Spacing.base,
    padding: Spacing.md,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    borderColor: Colors.primaryLight,
  },
  freeDeliveryText: { fontSize: FontSize.sm, color: Colors.primary, fontWeight: FontWeight.semiBold },
  deliveryHint: {
    backgroundColor: Colors.accentPale,
    marginHorizontal: Spacing.base,
    padding: Spacing.md,
    borderRadius: BorderRadius.lg,
  },
  deliveryHintText: { fontSize: FontSize.sm, color: Colors.accent, fontWeight: FontWeight.medium, textAlign: 'center' },
  promoSection: {
    flexDirection: 'row',
    margin: Spacing.base,
    gap: Spacing.md,
  },
  promoInput: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    backgroundColor: Colors.white,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    borderWidth: 1.5,
    borderColor: Colors.border,
    borderStyle: 'dashed',
  },
  promoPlaceholder: { fontSize: FontSize.base, color: Colors.textTertiary },
  promoApplyBtn: {
    backgroundColor: Colors.primary,
    paddingHorizontal: Spacing.base,
    borderRadius: BorderRadius.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  promoApplyText: { color: Colors.white, fontWeight: FontWeight.bold, fontSize: FontSize.base },
  billSection: {
    backgroundColor: Colors.white,
    margin: Spacing.base,
    borderRadius: BorderRadius.xl,
    padding: Spacing.base,
    ...Shadows.small,
  },
  billTitle: { fontSize: FontSize.lg, fontWeight: FontWeight.bold, color: Colors.textPrimary, marginBottom: Spacing.md },
  billRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: Spacing.md },
  billLabel: { fontSize: FontSize.base, color: Colors.textSecondary },
  billValue: { fontSize: FontSize.base, color: Colors.textPrimary, fontWeight: FontWeight.medium },
  freeText: { color: Colors.success, fontWeight: FontWeight.bold },
  discountText: { color: Colors.success },
  billDivider: { height: 1, backgroundColor: Colors.borderLight, marginBottom: Spacing.md },
  totalLabel: { fontSize: FontSize.lg, fontWeight: FontWeight.bold, color: Colors.textPrimary },
  totalValue: { fontSize: FontSize.xl, fontWeight: FontWeight.extraBold, color: Colors.primary },
  savingText: { fontSize: FontSize.sm, color: Colors.success, fontWeight: FontWeight.semiBold, marginTop: Spacing.sm },
  deliveryInfo: {
    backgroundColor: Colors.white,
    marginHorizontal: Spacing.base,
    borderRadius: BorderRadius.xl,
    padding: Spacing.base,
    gap: Spacing.md,
    ...Shadows.small,
  },
  infoRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md },
  infoText: { fontSize: FontSize.sm, color: Colors.textSecondary },
  checkoutBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.white,
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.md,
    borderTopWidth: 1,
    borderTopColor: Colors.borderLight,
    ...Shadows.large,
    gap: Spacing.base,
  },
  checkoutTotal: {},
  checkoutLabel: { fontSize: FontSize.xs, color: Colors.textTertiary },
  checkoutAmount: { fontSize: FontSize.xl, fontWeight: FontWeight.extraBold, color: Colors.textPrimary },
  checkoutBtn: { flex: 1 },
});
