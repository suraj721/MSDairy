import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Colors, FontSize, FontWeight, Spacing, BorderRadius, Shadows } from '../../constants';
import { Header } from '../../components/common/Header';
import { Button } from '../../components/common/Button';
import { useCartStore } from '../../store/cartStore';
import { useAuthStore } from '../../store/authStore';
import { useOrderStore } from '../../store/orderStore';

interface Props {
  navigation: any;
}

const PAYMENT_METHODS = [
  { id: 'upi', label: 'UPI Payment', icon: '📱', desc: 'GPay, PhonePe, Paytm' },
  { id: 'card', label: 'Credit / Debit Card', icon: '💳', desc: 'All major cards accepted' },
  { id: 'cod', label: 'Cash on Delivery', icon: '💵', desc: 'Pay when you receive' },
  { id: 'wallet', label: 'MS Dairy Wallet', icon: '👜', desc: '₹450 available' },
];

const DELIVERY_SLOTS = [
  { id: 's1', label: 'Express (30 min)', fee: 40, icon: '⚡' },
  { id: 's2', label: 'Today 2-4 PM', fee: 0, icon: '🕑' },
  { id: 's3', label: 'Today 6-8 PM', fee: 0, icon: '🕕' },
  { id: 's4', label: 'Tomorrow 7-9 AM', fee: 0, icon: '🌅' },
];

export const CheckoutScreen: React.FC<Props> = ({ navigation }) => {
  const { items, getTotalAmount, getDeliveryFee, getDiscount, clearCart } = useCartStore();
  const { user } = useAuthStore();
  const { addOrder } = useOrderStore();
  const [selectedPayment, setSelectedPayment] = useState('upi');
  const [selectedSlot, setSelectedSlot] = useState('s1');
  const [loading, setLoading] = useState(false);

  const subtotal = getTotalAmount();
  const slot = DELIVERY_SLOTS.find(s => s.id === selectedSlot);
  const deliveryFee = slot?.fee ?? getDeliveryFee();
  const discount = getDiscount();
  const total = subtotal + deliveryFee - discount;

  const defaultAddress = user?.addresses.find(a => a.isDefault) || user?.addresses[0];

  const handlePlaceOrder = async () => {
    if (!defaultAddress) {
      Alert.alert(
        'Delivery Address Required',
        'Please add a delivery address to complete your checkout.',
        [
          { text: 'Add Address', onPress: () => navigation.navigate('Addresses') },
          { text: 'Cancel', style: 'cancel' }
        ]
      );
      return;
    }
    setLoading(true);
    try {
      const payMethod = PAYMENT_METHODS.find(p => p.id === selectedPayment)?.label || 'UPI';
      const order = await addOrder(items, defaultAddress, payMethod, discount, deliveryFee);
      clearCart();
      navigation.replace('OrderSuccess', { orderId: order.id });
    } catch (err: any) {
      const msg = err?.response?.data?.error || 'Failed to place order. Please check your internet connection and try again.';
      Alert.alert('Checkout Failed', msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <Header title="Checkout" onBack={() => navigation.goBack()} />

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: Spacing.lg }}>
        {/* Delivery Address */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Ionicons name="location" size={18} color={Colors.primary} />
            <Text style={styles.sectionTitle}>Delivery Address</Text>
          </View>
          {defaultAddress ? (
            <View style={styles.addressCard}>
              <View style={styles.addressLabelRow}>
                <View style={styles.addressLabelBadge}>
                  <Text style={styles.addressLabelText}>{defaultAddress.label}</Text>
                </View>
                <View style={styles.defaultBadge}>
                  <Text style={styles.defaultText}>Default</Text>
                </View>
              </View>
              <Text style={styles.addressName}>{defaultAddress.fullName}</Text>
              <Text style={styles.addressLine}>{defaultAddress.line1}</Text>
              {defaultAddress.line2 && <Text style={styles.addressLine}>{defaultAddress.line2}</Text>}
              <Text style={styles.addressLine}>
                {defaultAddress.city}, {defaultAddress.state} - {defaultAddress.pincode}
              </Text>
              <Text style={styles.addressPhone}>{defaultAddress.phone}</Text>
              <TouchableOpacity
                style={styles.changeBtn}
                onPress={() => navigation.navigate('Addresses')}
              >
                <Text style={styles.changeBtnText}>Change Address</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <TouchableOpacity
              style={styles.addAddressBtn}
              onPress={() => navigation.navigate('Addresses')}
            >
              <Ionicons name="add-circle-outline" size={20} color={Colors.primary} />
              <Text style={styles.addAddressText}>Add Delivery Address</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Delivery Slot */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Ionicons name="time" size={18} color={Colors.primary} />
            <Text style={styles.sectionTitle}>Delivery Slot</Text>
          </View>
          <View style={styles.slotsGrid}>
            {DELIVERY_SLOTS.map(slot => (
              <TouchableOpacity
                key={slot.id}
                style={[styles.slotCard, selectedSlot === slot.id && styles.slotCardActive]}
                onPress={() => setSelectedSlot(slot.id)}
              >
                <Text style={styles.slotIcon}>{slot.icon}</Text>
                <Text style={[styles.slotLabel, selectedSlot === slot.id && styles.slotLabelActive]}>
                  {slot.label}
                </Text>
                <Text style={[styles.slotFee, selectedSlot === slot.id && styles.slotFeeActive]}>
                  {slot.fee === 0 ? 'Free' : `+₹${slot.fee}`}
                </Text>
                {selectedSlot === slot.id && (
                  <View style={styles.slotCheckmark}>
                    <Ionicons name="checkmark" size={12} color={Colors.white} />
                  </View>
                )}
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Order Summary */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Ionicons name="bag" size={18} color={Colors.primary} />
            <Text style={styles.sectionTitle}>Order Summary</Text>
          </View>
          <View style={styles.summaryCard}>
            {items.slice(0, 3).map(item => (
              <View key={item.product.id} style={styles.summaryItem}>
                <Text style={styles.summaryName} numberOfLines={1}>{item.product.name}</Text>
                <Text style={styles.summaryQty}>x{item.quantity}</Text>
                <Text style={styles.summaryPrice}>₹{item.product.price * item.quantity}</Text>
              </View>
            ))}
            {items.length > 3 && (
              <Text style={styles.moreItems}>+{items.length - 3} more items</Text>
            )}
          </View>
        </View>

        {/* Payment Method */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Ionicons name="wallet" size={18} color={Colors.primary} />
            <Text style={styles.sectionTitle}>Payment Method</Text>
          </View>
          {PAYMENT_METHODS.map(method => (
            <TouchableOpacity
              key={method.id}
              style={[styles.paymentOption, selectedPayment === method.id && styles.paymentOptionActive]}
              onPress={() => setSelectedPayment(method.id)}
            >
              <Text style={styles.paymentIcon}>{method.icon}</Text>
              <View style={styles.paymentInfo}>
                <Text style={[styles.paymentLabel, selectedPayment === method.id && styles.paymentLabelActive]}>
                  {method.label}
                </Text>
                <Text style={styles.paymentDesc}>{method.desc}</Text>
              </View>
              <View style={[styles.radio, selectedPayment === method.id && styles.radioActive]}>
                {selectedPayment === method.id && <View style={styles.radioDot} />}
              </View>
            </TouchableOpacity>
          ))}
        </View>

        {/* Bill Details */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Ionicons name="receipt" size={18} color={Colors.primary} />
            <Text style={styles.sectionTitle}>Bill Details</Text>
          </View>
          <View style={styles.billCard}>
            {[
              { label: 'Items Total', value: `₹${subtotal}` },
              { label: 'Delivery Fee', value: deliveryFee === 0 ? 'FREE' : `₹${deliveryFee}`, color: Colors.success },
              ...(discount > 0 ? [{ label: 'Discount Applied', value: `-₹${discount}`, color: Colors.success }] : []),
            ].map(row => (
              <View key={row.label} style={styles.billRow}>
                <Text style={styles.billLabel}>{row.label}</Text>
                <Text style={[styles.billValue, { color: row.color || Colors.textPrimary }]}>{row.value}</Text>
              </View>
            ))}
            <View style={styles.billDivider} />
            <View style={styles.billRow}>
              <Text style={styles.billTotalLabel}>To Pay</Text>
              <Text style={styles.billTotalValue}>₹{total}</Text>
            </View>
          </View>
        </View>
      </ScrollView>

      {/* Place Order Bar */}
      <View style={styles.placeOrderBar}>
        <View>
          <Text style={styles.poAmount}>₹{total}</Text>
          <Text style={styles.poLabel}>Total payable</Text>
        </View>
        <Button
          title="Place Order"
          onPress={handlePlaceOrder}
          loading={loading}
          gradient
          style={styles.placeOrderBtn}
        />
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  section: {
    margin: Spacing.base,
    marginBottom: 0,
    backgroundColor: Colors.white,
    borderRadius: BorderRadius.xl,
    padding: Spacing.base,
    ...Shadows.small,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginBottom: Spacing.base,
  },
  sectionTitle: { fontSize: FontSize.base, fontWeight: FontWeight.bold, color: Colors.textPrimary },
  addressCard: { gap: Spacing.sm },
  addressLabelRow: { flexDirection: 'row', gap: Spacing.sm },
  addressLabelBadge: {
    backgroundColor: Colors.primaryPale,
    paddingHorizontal: Spacing.md,
    paddingVertical: 4,
    borderRadius: BorderRadius.full,
  },
  addressLabelText: { fontSize: FontSize.sm, color: Colors.primary, fontWeight: FontWeight.semiBold },
  defaultBadge: {
    backgroundColor: Colors.accentPale,
    paddingHorizontal: Spacing.md,
    paddingVertical: 4,
    borderRadius: BorderRadius.full,
  },
  defaultText: { fontSize: FontSize.sm, color: Colors.accent, fontWeight: FontWeight.semiBold },
  addressName: { fontSize: FontSize.base, fontWeight: FontWeight.bold, color: Colors.textPrimary },
  addressLine: { fontSize: FontSize.sm, color: Colors.textSecondary },
  addressPhone: { fontSize: FontSize.sm, color: Colors.textSecondary },
  changeBtn: { alignSelf: 'flex-start', marginTop: Spacing.sm },
  changeBtnText: { fontSize: FontSize.sm, color: Colors.secondary, fontWeight: FontWeight.semiBold },
  addAddressBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    padding: Spacing.md,
    borderRadius: BorderRadius.lg,
    borderWidth: 1.5,
    borderColor: Colors.primary,
    borderStyle: 'dashed',
  },
  addAddressText: { fontSize: FontSize.base, color: Colors.primary, fontWeight: FontWeight.medium },
  slotsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.md },
  slotCard: {
    width: '47%',
    backgroundColor: Colors.background,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    gap: 4,
    borderWidth: 1.5,
    borderColor: Colors.border,
    position: 'relative',
  },
  slotCardActive: { borderColor: Colors.primary, backgroundColor: Colors.primaryPale },
  slotIcon: { fontSize: 20 },
  slotLabel: { fontSize: FontSize.sm, fontWeight: FontWeight.semiBold, color: Colors.textPrimary, lineHeight: 18 },
  slotLabelActive: { color: Colors.primary },
  slotFee: { fontSize: FontSize.xs, color: Colors.textTertiary },
  slotFeeActive: { color: Colors.primary, fontWeight: FontWeight.bold },
  slotCheckmark: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  summaryCard: { gap: Spacing.sm },
  summaryItem: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  summaryName: { flex: 1, fontSize: FontSize.sm, color: Colors.textSecondary },
  summaryQty: { fontSize: FontSize.sm, color: Colors.textTertiary, width: 30 },
  summaryPrice: { fontSize: FontSize.sm, fontWeight: FontWeight.semiBold, color: Colors.textPrimary },
  moreItems: { fontSize: FontSize.sm, color: Colors.primary, fontWeight: FontWeight.medium },
  paymentOption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    padding: Spacing.md,
    borderRadius: BorderRadius.lg,
    borderWidth: 1.5,
    borderColor: Colors.border,
    marginBottom: Spacing.sm,
  },
  paymentOptionActive: { borderColor: Colors.primary, backgroundColor: Colors.primaryPale },
  paymentIcon: { fontSize: 24 },
  paymentInfo: { flex: 1 },
  paymentLabel: { fontSize: FontSize.base, fontWeight: FontWeight.semiBold, color: Colors.textPrimary },
  paymentLabelActive: { color: Colors.primary },
  paymentDesc: { fontSize: FontSize.xs, color: Colors.textTertiary, marginTop: 2 },
  radio: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioActive: { borderColor: Colors.primary },
  radioDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: Colors.primary },
  billCard: { gap: Spacing.md },
  billRow: { flexDirection: 'row', justifyContent: 'space-between' },
  billLabel: { fontSize: FontSize.base, color: Colors.textSecondary },
  billValue: { fontSize: FontSize.base, fontWeight: FontWeight.medium },
  billDivider: { height: 1, backgroundColor: Colors.borderLight },
  billTotalLabel: { fontSize: FontSize.lg, fontWeight: FontWeight.bold, color: Colors.textPrimary },
  billTotalValue: { fontSize: FontSize.xl, fontWeight: FontWeight.extraBold, color: Colors.primary },
  placeOrderBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Colors.white,
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.md,
    borderTopWidth: 1,
    borderTopColor: Colors.borderLight,
    ...Shadows.large,
    gap: Spacing.base,
  },
  poAmount: { fontSize: FontSize.xl, fontWeight: FontWeight.extraBold, color: Colors.textPrimary },
  poLabel: { fontSize: FontSize.xs, color: Colors.textTertiary },
  placeOrderBtn: { flex: 1 },
});
