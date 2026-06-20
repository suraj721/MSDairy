import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Colors, FontSize, FontWeight, Spacing, BorderRadius, Shadows } from '../../constants';

interface NotificationItem {
  id: string;
  type: 'order' | 'vet' | 'grooming' | 'reward' | 'promo';
  title: string;
  body: string;
  time: string;
  unread: boolean;
}

const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'n1',
    type: 'order',
    title: '🚚 Order Shipped',
    body: 'Your order #ORD003 has been handed over to our delivery executive and is on the way to your door.',
    time: '2 hours ago',
    unread: true,
  },
  {
    id: 'n2',
    type: 'vet',
    title: '🩺 Appointment Confirmed',
    body: 'Your pet consultation with Dr. Anjali Sharma for Max is confirmed for June 27 at 11:00 AM.',
    time: '1 day ago',
    unread: true,
  },
  {
    id: 'n3',
    type: 'reward',
    title: '⭐ Loyalty Points Credited',
    body: 'Congratulations! You earned 50 loyalty points on your recent fresh dairy order. Keep ordering to unlock premium tiers.',
    time: '2 days ago',
    unread: false,
  },
  {
    id: 'n4',
    type: 'grooming',
    title: '✂️ Grooming Slot Booked',
    body: 'Grooming session booked successfully for Charlie on June 25 at 10:00 AM. Our expert groomer will reach your home.',
    time: '3 days ago',
    unread: false,
  },
  {
    id: 'n5',
    type: 'promo',
    title: '🧀 Special Weekend Offer',
    body: 'Get 20% OFF on artisanal cheese spreads and salted gourmet butter. Use code PURE20 at checkout.',
    time: '5 days ago',
    unread: false,
  },
];

interface Props {
  navigation: any;
}

export const NotificationsScreen: React.FC<Props> = ({ navigation }) => {
  const [notifications, setNotifications] = useState<NotificationItem[]>(INITIAL_NOTIFICATIONS);

  const handleMarkAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
  };

  const handleClearAll = () => {
    setNotifications([]);
  };

  const handleToggleRead = (id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, unread: false } : n))
    );
  };

  const getIconConfig = (type: NotificationItem['type']) => {
    switch (type) {
      case 'order':
        return { name: 'cube-outline', color: Colors.secondary, bg: Colors.secondaryPale };
      case 'vet':
        return { name: 'pulse-outline', color: Colors.primary, bg: Colors.primaryPale };
      case 'grooming':
        return { name: 'cut-outline', color: '#00bcd4', bg: '#e0f7fa' };
      case 'reward':
        return { name: 'star-outline', color: Colors.accent, bg: Colors.accentPale };
      case 'promo':
        return { name: 'gift-outline', color: Colors.error, bg: '#ffebee' };
    }
  };

  const NotificationCard = ({ item }: { item: NotificationItem }) => {
    const icon = getIconConfig(item.type);
    return (
      <TouchableOpacity
        style={[styles.card, item.unread && styles.cardUnread]}
        onPress={() => handleToggleRead(item.id)}
        activeOpacity={0.8}
      >
        <View style={[styles.iconWrapper, { backgroundColor: icon.bg }]}>
          <Ionicons name={icon.name as any} size={20} color={icon.color} />
        </View>

        <View style={styles.cardContent}>
          <View style={styles.cardHeader}>
            <Text style={[styles.title, item.unread && styles.titleUnread]}>{item.title}</Text>
            <Text style={styles.time}>{item.time}</Text>
          </View>
          <Text style={styles.body}>{item.body}</Text>
        </View>

        {item.unread && <View style={styles.unreadDot} />}
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color={Colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Notifications</Text>
        {notifications.length > 0 ? (
          <TouchableOpacity onPress={handleMarkAllRead}>
            <Text style={styles.markReadText}>Read All</Text>
          </TouchableOpacity>
        ) : (
          <View style={styles.headerPlaceholder} />
        )}
      </View>

      {/* List */}
      {notifications.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Ionicons name="notifications-off-outline" size={64} color={Colors.textTertiary} />
          <Text style={styles.emptyText}>All caught up! 🎈</Text>
          <Text style={styles.emptySubtext}>You will receive push updates here when your order ships or booking statuses update.</Text>
        </View>
      ) : (
        <View style={{ flex: 1 }}>
          <FlatList
            data={notifications}
            renderItem={({ item }) => <NotificationCard item={item} />}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
          />
          <TouchableOpacity style={styles.clearBtn} onPress={handleClearAll}>
            <Text style={styles.clearBtnText}>Clear All Notifications</Text>
          </TouchableOpacity>
        </View>
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.base,
    height: 56,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
    backgroundColor: Colors.white,
  },
  backBtn: { padding: Spacing.xs },
  headerTitle: { fontSize: FontSize.base, fontWeight: FontWeight.bold, color: Colors.textPrimary },
  markReadText: { fontSize: FontSize.xs, fontWeight: FontWeight.bold, color: Colors.primary },
  headerPlaceholder: { width: 32 },
  listContent: { padding: Spacing.base, paddingBottom: 100 },
  card: {
    flexDirection: 'row',
    backgroundColor: Colors.white,
    borderRadius: BorderRadius.xl,
    padding: Spacing.base,
    marginBottom: Spacing.base,
    alignItems: 'center',
    position: 'relative',
    ...Shadows.small,
  },
  cardUnread: {
    borderLeftWidth: 3,
    borderLeftColor: Colors.primary,
  },
  iconWrapper: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  cardContent: { flex: 1, marginRight: 8 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
  title: { fontSize: FontSize.sm, fontWeight: FontWeight.semiBold, color: Colors.textSecondary },
  titleUnread: { color: Colors.textPrimary, fontWeight: FontWeight.bold },
  time: { fontSize: 10, color: Colors.textTertiary },
  body: { fontSize: FontSize.xs, color: Colors.textSecondary, lineHeight: 16 },
  unreadDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: Colors.primary, position: 'absolute', top: 12, right: 12 },
  emptyContainer: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: Spacing.xl, marginTop: 80 },
  emptyText: { fontSize: FontSize.base, fontWeight: FontWeight.bold, color: Colors.textSecondary, marginTop: Spacing.md },
  emptySubtext: { fontSize: FontSize.xs, color: Colors.textTertiary, textAlign: 'center', marginTop: Spacing.xs, lineHeight: 18 },
  clearBtn: {
    position: 'absolute',
    bottom: 20,
    alignSelf: 'center',
    backgroundColor: Colors.white,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: BorderRadius.xl,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    ...Shadows.small,
  },
  clearBtnText: { fontSize: FontSize.xs, color: Colors.textSecondary, fontWeight: FontWeight.bold },
});
