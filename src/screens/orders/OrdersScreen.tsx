import React, { useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Image,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Colors, FontSize, FontWeight, Spacing, BorderRadius, Shadows } from '../../constants';
import { Header } from '../../components/common/Header';
import { EmptyState } from '../../components/common/EmptyState';
import { useOrderStore } from '../../store/orderStore';
import { useAuthStore } from '../../store/authStore';
import { Order, OrderStatus } from '../../types';

interface Props {
  navigation: any;
}

const STATUS_CONFIG: Record<OrderStatus, { color: string; bg: string; icon: string; label: string }> = {
  pending: { color: Colors.warning, bg: '#FFF8E1', icon: 'time', label: 'Pending' },
  confirmed: { color: Colors.secondary, bg: Colors.secondaryPale, icon: 'checkmark-circle', label: 'Confirmed' },
  processing: { color: Colors.accent, bg: Colors.accentPale, icon: 'cog', label: 'Processing' },
  shipped: { color: Colors.primary, bg: Colors.primaryPale, icon: 'bicycle', label: 'On the way' },
  delivered: { color: Colors.success, bg: '#E8F5E9', icon: 'checkmark-done-circle', label: 'Delivered' },
  cancelled: { color: Colors.error, bg: '#FFEBEE', icon: 'close-circle', label: 'Cancelled' },
};

export const OrdersScreen: React.FC<Props> = ({ navigation }) => {
  const { orders, isLoading, fetchOrders } = useOrderStore();
  const { isAuthenticated } = useAuthStore();

  useEffect(() => {
    if (isAuthenticated) fetchOrders();
  }, [isAuthenticated]);

  const OrderCard = ({ order }: { order: Order }) => {
    const statusInfo = STATUS_CONFIG[order.status];
    const firstItem = order.items[0];

    return (
      <TouchableOpacity style={styles.orderCard} activeOpacity={0.9}>
        <View style={styles.orderHeader}>
          <View>
            <Text style={styles.orderId}>#{order.id}</Text>
            <Text style={styles.orderDate}>
              {new Date(order.createdAt).toLocaleDateString('en-IN', {
                day: 'numeric',
                month: 'short',
                year: 'numeric',
              })}
            </Text>
          </View>
          <View style={[styles.statusBadge, { backgroundColor: statusInfo.bg }]}>
            <Ionicons name={statusInfo.icon as any} size={14} color={statusInfo.color} />
            <Text style={[styles.statusText, { color: statusInfo.color }]}>{statusInfo.label}</Text>
          </View>
        </View>

        <View style={styles.orderItems}>
          <Image source={{ uri: firstItem.product.image }} style={styles.itemImage} />
          <View style={styles.itemDetails}>
            <Text style={styles.itemName} numberOfLines={1}>{firstItem.product.name}</Text>
            {order.items.length > 1 && (
              <Text style={styles.moreItems}>+{order.items.length - 1} more items</Text>
            )}
            <Text style={styles.itemQty}>Qty: {firstItem.quantity}</Text>
          </View>
        </View>

        <View style={styles.orderFooter}>
          <View>
            <Text style={styles.totalLabel}>Total Amount</Text>
            <Text style={styles.totalAmount}>₹{order.totalAmount}</Text>
          </View>
          <View style={styles.footerActions}>
            {order.status === 'delivered' && (
              <TouchableOpacity style={styles.reorderBtn}>
                <Ionicons name="refresh" size={16} color={Colors.primary} />
                <Text style={styles.reorderText}>Reorder</Text>
              </TouchableOpacity>
            )}
            <TouchableOpacity style={styles.trackBtn}>
              <Text style={styles.trackText}>
                {order.status === 'delivered' ? 'View Details' : 'Track Order'}
              </Text>
              <Ionicons name="chevron-forward" size={16} color={Colors.primary} />
            </TouchableOpacity>
          </View>
        </View>

        {order.status === 'shipped' && order.estimatedDelivery && (
          <View style={styles.deliveryBanner}>
            <Ionicons name="bicycle" size={16} color={Colors.primary} />
            <Text style={styles.deliveryBannerText}>
              Arriving in {order.estimatedDelivery}
            </Text>
          </View>
        )}
      </TouchableOpacity>
    );
  };

  if (isLoading) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <Header title="My Orders" onBack={() => navigation.goBack()} />
        <ActivityIndicator style={{ marginTop: 60 }} size="large" color={Colors.primary} />
      </SafeAreaView>
    );
  }

  if (orders.length === 0) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <Header title="My Orders" onBack={() => navigation.goBack()} />
        <EmptyState
          icon="bag-outline"
          title="No orders yet"
          subtitle="Start shopping to place your first order with MS Dairy"
          actionText="Shop Now"
          onAction={() => navigation.navigate('HomeTab')}
        />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <Header title={`My Orders (${orders.length})`} onBack={() => navigation.goBack()} />

      <FlatList
        data={orders}
        renderItem={({ item }) => <OrderCard order={item} />}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  listContent: { padding: Spacing.base, paddingBottom: 100 },
  orderCard: {
    backgroundColor: Colors.white,
    borderRadius: BorderRadius.xl,
    padding: Spacing.base,
    marginBottom: Spacing.md,
    ...Shadows.medium,
    gap: Spacing.md,
  },
  orderHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  orderId: { fontSize: FontSize.sm, fontWeight: FontWeight.bold, color: Colors.textPrimary },
  orderDate: { fontSize: FontSize.xs, color: Colors.textTertiary, marginTop: 2 },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.full,
  },
  statusText: { fontSize: FontSize.xs, fontWeight: FontWeight.bold },
  orderItems: { flexDirection: 'row', gap: Spacing.md, alignItems: 'center' },
  itemImage: { width: 60, height: 60, borderRadius: BorderRadius.md, resizeMode: 'cover' },
  itemDetails: { flex: 1 },
  itemName: { fontSize: FontSize.base, fontWeight: FontWeight.semiBold, color: Colors.textPrimary },
  moreItems: { fontSize: FontSize.xs, color: Colors.textTertiary, marginTop: 2 },
  itemQty: { fontSize: FontSize.sm, color: Colors.textSecondary, marginTop: 4 },
  orderFooter: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  totalLabel: { fontSize: FontSize.xs, color: Colors.textTertiary },
  totalAmount: { fontSize: FontSize.xl, fontWeight: FontWeight.bold, color: Colors.textPrimary },
  footerActions: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md },
  reorderBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderWidth: 1.5,
    borderColor: Colors.primary,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.lg,
  },
  reorderText: { fontSize: FontSize.sm, color: Colors.primary, fontWeight: FontWeight.medium },
  trackBtn: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  trackText: { fontSize: FontSize.sm, color: Colors.primary, fontWeight: FontWeight.semiBold },
  deliveryBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.primaryPale,
    padding: Spacing.md,
    borderRadius: BorderRadius.lg,
  },
  deliveryBannerText: { fontSize: FontSize.sm, color: Colors.primary, fontWeight: FontWeight.medium },
});
