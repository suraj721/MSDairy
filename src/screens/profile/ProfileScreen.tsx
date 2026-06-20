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
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { Colors, FontSize, FontWeight, Spacing, BorderRadius, Shadows } from '../../constants';
import { useAuthStore } from '../../store/authStore';
import { useOrderStore } from '../../store/orderStore';

interface Props {
  navigation: any;
  onLogout: () => void;
}

export const ProfileScreen: React.FC<Props> = ({ navigation, onLogout }) => {
  const { user, logout } = useAuthStore();
  const { orders } = useOrderStore();

  const handleLogout = () => {
    Alert.alert('Logout', 'Are you sure you want to logout?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Logout',
        style: 'destructive',
        onPress: () => {
          logout();
          onLogout();
        },
      },
    ]);
  };

  const MenuItem = ({
    icon,
    label,
    subtitle,
    onPress,
    badge,
    color = Colors.textPrimary,
  }: {
    icon: keyof typeof Ionicons.glyphMap;
    label: string;
    subtitle?: string;
    onPress: () => void;
    badge?: string;
    color?: string;
  }) => (
    <TouchableOpacity style={styles.menuItem} onPress={onPress} activeOpacity={0.7}>
      <View style={[styles.menuIcon, { backgroundColor: color + '15' }]}>
        <Ionicons name={icon} size={20} color={color} />
      </View>
      <View style={styles.menuContent}>
        <Text style={[styles.menuLabel, { color }]}>{label}</Text>
        {subtitle && <Text style={styles.menuSubtitle}>{subtitle}</Text>}
      </View>
      {badge && (
        <View style={styles.menuBadge}>
          <Text style={styles.menuBadgeText}>{badge}</Text>
        </View>
      )}
      <Ionicons name="chevron-forward" size={18} color={Colors.textTertiary} />
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Profile Header */}
        <LinearGradient colors={['#1A7F4B', '#2ECC71']} style={styles.header}>
          <View style={styles.profileRow}>
            <View style={styles.avatarContainer}>
              {user?.avatar ? (
                <Image source={{ uri: user.avatar }} style={styles.avatar} />
              ) : (
                <View style={styles.avatarPlaceholder}>
                  <Text style={styles.avatarInitial}>
                    {user?.name?.charAt(0) || 'U'}
                  </Text>
                </View>
              )}
              <TouchableOpacity style={styles.editAvatar}>
                <Ionicons name="camera" size={14} color={Colors.white} />
              </TouchableOpacity>
            </View>
            <View style={styles.profileInfo}>
              <Text style={styles.profileName}>{user?.name || 'User'}</Text>
              <Text style={styles.profileEmail}>{user?.email}</Text>
              <Text style={styles.profilePhone}>{user?.phone}</Text>
            </View>
            <TouchableOpacity
              style={styles.editProfileBtn}
              onPress={() => navigation.navigate('EditProfile')}
            >
              <Ionicons name="create-outline" size={18} color={Colors.white} />
            </TouchableOpacity>
          </View>

          {/* Stats */}
          <View style={styles.statsRow}>
            {[
              { label: 'Orders', value: orders.length.toString(), icon: '📦' },
              { label: 'Loyalty Pts', value: (user?.loyaltyPoints || 0).toString(), icon: '⭐' },
              { label: 'Addresses', value: (user?.addresses.length || 0).toString(), icon: '📍' },
            ].map(stat => (
              <View key={stat.label} style={styles.statItem}>
                <Text style={styles.statIcon}>{stat.icon}</Text>
                <Text style={styles.statValue}>{stat.value}</Text>
                <Text style={styles.statLabel}>{stat.label}</Text>
              </View>
            ))}
          </View>
        </LinearGradient>

        {/* Loyalty Card */}
        <View style={styles.loyaltyCard}>
          <LinearGradient
            colors={[Colors.accent, '#FF9800']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.loyaltyGrad}
          >
            <View>
              <Text style={styles.loyaltyTitle}>🌟 Loyalty Points</Text>
              <Text style={styles.loyaltyPoints}>{user?.loyaltyPoints || 0} pts</Text>
              <Text style={styles.loyaltySubtitle}>Worth ₹{(user?.loyaltyPoints || 0) / 10} discount</Text>
            </View>
            <View style={styles.loyaltyProgress}>
              <Text style={styles.loyaltyNextLabel}>Next tier: Gold</Text>
              <View style={styles.progressBar}>
                <View style={[styles.progressFill, { width: `${Math.min(((user?.loyaltyPoints || 0) / 1000) * 100, 100)}%` }]} />
              </View>
              <Text style={styles.progressText}>{user?.loyaltyPoints || 0}/1000 pts</Text>
            </View>
          </LinearGradient>
        </View>

        {/* Menu Sections */}
        <View style={styles.menuSection}>
          <Text style={styles.sectionTitle}>My Account</Text>
          <View style={styles.menuCard}>
            <MenuItem
              icon="bag-outline"
              label="My Orders"
              subtitle={`${orders.length} orders`}
              onPress={() => navigation.navigate('Orders')}
              badge={orders.length > 0 ? orders.length.toString() : undefined}
            />
            <MenuItem
              icon="location-outline"
              label="Delivery Addresses"
              subtitle={`${user?.addresses.length || 0} saved`}
              onPress={() => navigation.navigate('Addresses')}
            />
            <MenuItem
              icon="heart-outline"
              label="Wishlist"
              subtitle="Save items for later"
              onPress={() => {}}
            />
            <MenuItem
              icon="wallet-outline"
              label="Payments & Wallet"
              subtitle="Manage payment methods"
              onPress={() => {}}
            />
          </View>
        </View>

        <View style={styles.menuSection}>
          <Text style={styles.sectionTitle}>Pet Services</Text>
          <View style={styles.menuCard}>
            <MenuItem
              icon="paw-outline"
              label="My Grooming Bookings"
              onPress={() => navigation.navigate('Grooming')}
            />
            <MenuItem
              icon="medical-outline"
              label="Vet Appointments"
              onPress={() => navigation.navigate('VetList')}
            />
            <MenuItem
              icon="heart-circle-outline"
              label="Pet Adoption Interests"
              onPress={() => navigation.navigate('PetAdoption')}
            />
          </View>
        </View>

        <View style={styles.menuSection}>
          <Text style={styles.sectionTitle}>Offers & Rewards</Text>
          <View style={styles.menuCard}>
            <MenuItem
              icon="gift-outline"
              label="Refer & Earn"
              subtitle="Get ₹100 for each referral"
              onPress={() => {}}
              color={Colors.accent}
            />
            <MenuItem
              icon="pricetag-outline"
              label="Promo Codes"
              onPress={() => {}}
            />
            <MenuItem
              icon="trophy-outline"
              label="Loyalty Program"
              onPress={() => {}}
              color={Colors.accent}
            />
          </View>
        </View>

        <View style={styles.menuSection}>
          <Text style={styles.sectionTitle}>Support</Text>
          <View style={styles.menuCard}>
            <MenuItem
              icon="help-circle-outline"
              label="Help & FAQ"
              onPress={() => {}}
            />
            <MenuItem
              icon="chatbubble-outline"
              label="Chat with Us"
              onPress={() => {}}
            />
            <MenuItem
              icon="star-outline"
              label="Rate the App"
              onPress={() => {}}
            />
            <MenuItem
              icon="document-text-outline"
              label="Terms & Privacy Policy"
              onPress={() => {}}
            />
          </View>
        </View>

        <View style={styles.menuSection}>
          <View style={styles.menuCard}>
            <MenuItem
              icon="log-out-outline"
              label="Logout"
              onPress={handleLogout}
              color={Colors.error}
            />
          </View>
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerText}>MS Dairy v1.0.0</Text>
          <Text style={styles.footerSubtext}>Made with ❤️ for fresh dairy & pet care</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: {
    paddingHorizontal: Spacing.base,
    paddingTop: Spacing.base,
    paddingBottom: Spacing.xl,
  },
  profileRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.base, marginBottom: Spacing.xl },
  avatarContainer: { position: 'relative' },
  avatar: { width: 70, height: 70, borderRadius: 35, borderWidth: 2, borderColor: Colors.white },
  avatarPlaceholder: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: 'rgba(255,255,255,0.25)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarInitial: { fontSize: FontSize['3xl'], fontWeight: FontWeight.bold, color: Colors.white },
  editAvatar: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: Colors.primary,
    borderWidth: 2,
    borderColor: Colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileInfo: { flex: 1 },
  profileName: { fontSize: FontSize.xl, fontWeight: FontWeight.bold, color: Colors.white },
  profileEmail: { fontSize: FontSize.sm, color: 'rgba(255,255,255,0.8)', marginTop: 2 },
  profilePhone: { fontSize: FontSize.sm, color: 'rgba(255,255,255,0.7)', marginTop: 2 },
  editProfileBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  statsRow: { flexDirection: 'row', gap: Spacing.md },
  statItem: {
    flex: 1,
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    alignItems: 'center',
  },
  statIcon: { fontSize: 20, marginBottom: 4 },
  statValue: { fontSize: FontSize.xl, fontWeight: FontWeight.bold, color: Colors.white },
  statLabel: { fontSize: FontSize.xs, color: 'rgba(255,255,255,0.75)' },
  loyaltyCard: { margin: Spacing.base, borderRadius: BorderRadius.xl, overflow: 'hidden', ...Shadows.medium },
  loyaltyGrad: { padding: Spacing.base, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  loyaltyTitle: { fontSize: FontSize.sm, color: Colors.white, fontWeight: FontWeight.medium },
  loyaltyPoints: { fontSize: FontSize['3xl'], fontWeight: FontWeight.extraBold, color: Colors.white },
  loyaltySubtitle: { fontSize: FontSize.xs, color: 'rgba(255,255,255,0.8)' },
  loyaltyProgress: { alignItems: 'flex-end', gap: 4 },
  loyaltyNextLabel: { fontSize: FontSize.xs, color: 'rgba(255,255,255,0.8)' },
  progressBar: {
    width: 100,
    height: 6,
    backgroundColor: 'rgba(255,255,255,0.3)',
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressFill: { height: '100%', backgroundColor: Colors.white, borderRadius: 3 },
  progressText: { fontSize: FontSize.xs, color: Colors.white, fontWeight: FontWeight.medium },
  menuSection: { marginHorizontal: Spacing.base, marginBottom: Spacing.base },
  sectionTitle: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.semiBold,
    color: Colors.textTertiary,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: Spacing.sm,
    marginLeft: Spacing.xs,
  },
  menuCard: {
    backgroundColor: Colors.white,
    borderRadius: BorderRadius.xl,
    overflow: 'hidden',
    ...Shadows.small,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.md,
    gap: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  menuIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuContent: { flex: 1 },
  menuLabel: { fontSize: FontSize.base, fontWeight: FontWeight.medium },
  menuSubtitle: { fontSize: FontSize.xs, color: Colors.textTertiary, marginTop: 2 },
  menuBadge: {
    backgroundColor: Colors.primary,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: BorderRadius.full,
    minWidth: 22,
    alignItems: 'center',
  },
  menuBadgeText: { fontSize: FontSize.xs, color: Colors.white, fontWeight: FontWeight.bold },
  footer: { alignItems: 'center', paddingVertical: Spacing['2xl'] },
  footerText: { fontSize: FontSize.sm, color: Colors.textTertiary, fontWeight: FontWeight.medium },
  footerSubtext: { fontSize: FontSize.xs, color: Colors.textTertiary, marginTop: 4 },
});
