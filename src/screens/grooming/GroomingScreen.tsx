import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Image,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { Colors, FontSize, FontWeight, Spacing, BorderRadius, Shadows } from '../../constants';
import { Header } from '../../components/common/Header';
import { RatingStars } from '../../components/common/RatingStars';
import { groomingApi } from '../../services/api';
import { GroomingService } from '../../types';
import { Skeleton } from '../../components/common/SkeletonLoader';

const GROOMING_TABS = [
  { id: 'all', label: 'All Services' },
  { id: 'dog', label: 'Dogs' },
  { id: 'cat', label: 'Cats' },
];

interface Props {
  navigation: any;
}

export const GroomingScreen: React.FC<Props> = ({ navigation }) => {
  const [activeTab, setActiveTab] = useState('all');
  const [services, setServices] = useState<GroomingService[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadServices = async () => {
    try {
      const res = await groomingApi.services();
      setServices(res.data);
    } catch {
      // Keep existing or show offline fallbacks
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadServices();
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadServices();
    setRefreshing(false);
  };

  const filtered = activeTab === 'all'
    ? services
    : services.filter(s => s.category === activeTab || s.category === 'all');

  const ServiceCard = ({ service }: { service: GroomingService }) => (
    <TouchableOpacity
      style={styles.card}
      onPress={() => navigation.navigate('GroomingBooking', { serviceId: service.id })}
      activeOpacity={0.9}
    >
      <Image source={{ uri: service.image }} style={styles.cardImage} />
      <LinearGradient colors={['transparent', 'rgba(0,0,0,0.6)']} style={styles.cardOverlay} />

      <View style={styles.durationBadge}>
        <Ionicons name="time-outline" size={12} color={Colors.white} />
        <Text style={styles.durationText}>{service.duration}</Text>
      </View>

      <View style={styles.cardContent}>
        <Text style={styles.cardName}>{service.name}</Text>
        <RatingStars rating={service.rating} reviewCount={service.reviewCount} size={11} />

        <View style={styles.includesSection}>
          {service.includes.slice(0, 3).map((item, i) => (
            <View key={i} style={styles.includeChip}>
              <Ionicons name="checkmark-circle" size={12} color={Colors.primaryLight} />
              <Text style={styles.includeText}>{item}</Text>
            </View>
          ))}
          {service.includes.length > 3 && (
            <Text style={styles.moreIncludes}>+{service.includes.length - 3} more</Text>
          )}
        </View>

        <View style={styles.cardFooter}>
          <View>
            <Text style={styles.priceLabel}>Starting from</Text>
            <Text style={styles.price}>₹{service.price}</Text>
          </View>
          <TouchableOpacity
            style={styles.bookBtn}
            onPress={() => navigation.navigate('GroomingBooking', { serviceId: service.id })}
          >
            <Text style={styles.bookBtnText}>Book Now</Text>
          </TouchableOpacity>
        </View>
      </View>
    </TouchableOpacity>
  );

  const GroomingCardSkeleton = () => (
    <View style={styles.card}>
      <Skeleton height={180} borderRadius={0} />
      <View style={styles.cardContent}>
        <Skeleton width="60%" height={22} style={{ marginBottom: 8 }} />
        <Skeleton width="30%" height={14} style={{ marginBottom: 12 }} />
        <View style={{ flexDirection: 'row', gap: 6, marginVertical: 12 }}>
          <Skeleton width={100} height={24} borderRadius={12} />
          <Skeleton width={120} height={24} borderRadius={12} />
        </View>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 12 }}>
          <View style={{ gap: 4 }}>
            <Skeleton width={60} height={10} />
            <Skeleton width={80} height={20} />
          </View>
          <Skeleton width={100} height={40} borderRadius={8} />
        </View>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <Header title="Pet Grooming" onBack={() => navigation.goBack()} />

      <FlatList
        data={loading ? ([1, 2] as any[]) : filtered}
        renderItem={({ item }) => loading ? <GroomingCardSkeleton /> : <ServiceCard service={item as GroomingService} />}
        keyExtractor={item => loading ? String(item) : (item as GroomingService).id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.primary} />
        }
        ListHeaderComponent={() => (
          <>
            {/* Hero Banner */}
            <LinearGradient colors={['#E3F2FD', Colors.white]} style={styles.hero}>
              <View style={styles.heroContent}>
                <Text style={styles.heroTitle}>Expert Pet Grooming ✂️</Text>
                <Text style={styles.heroSubtitle}>
                  Professional grooming services at your doorstep or in our salon
                </Text>
                <View style={styles.heroStats}>
                  {[
                    { icon: '⭐', value: '4.9', label: 'Rating' },
                    { icon: '✂️', value: '2000+', label: 'Groomed' },
                    { icon: '👨‍💼', value: '10+', label: 'Experts' },
                  ].map(stat => (
                    <View key={stat.label} style={styles.heroStat}>
                      <Text style={styles.heroStatIcon}>{stat.icon}</Text>
                      <Text style={styles.heroStatValue}>{stat.value}</Text>
                      <Text style={styles.heroStatLabel}>{stat.label}</Text>
                    </View>
                  ))}
                </View>
              </View>
            </LinearGradient>

            {/* How it Works */}
            <View style={styles.howItWorks}>
              <Text style={styles.howTitle}>How It Works</Text>
              <View style={styles.stepsRow}>
                {[
                  { step: '1', icon: '📱', label: 'Book Online' },
                  { step: '2', icon: '📅', label: 'Pick Slot' },
                  { step: '3', icon: '✂️', label: 'Grooming' },
                  { step: '4', icon: '🐾', label: 'Happy Pet' },
                ].map((step, i) => (
                  <View key={step.step} style={styles.stepItem}>
                    <View style={styles.stepCircle}>
                      <Text style={styles.stepIcon}>{step.icon}</Text>
                    </View>
                    <Text style={styles.stepLabel}>{step.label}</Text>
                    {i < 3 && <View style={styles.stepLine} />}
                  </View>
                ))}
              </View>
            </View>

            {/* Tabs */}
            <View style={styles.tabsRow}>
              {GROOMING_TABS.map(tab => (
                <TouchableOpacity
                  key={tab.id}
                  style={[styles.tab, activeTab === tab.id && styles.tabActive]}
                  onPress={() => setActiveTab(tab.id)}
                >
                  <Text style={[styles.tabLabel, activeTab === tab.id && styles.tabLabelActive]}>
                    {tab.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </>
        )}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  hero: { padding: Spacing.base },
  heroContent: {},
  heroTitle: { fontSize: FontSize.xl, fontWeight: FontWeight.bold, color: Colors.textPrimary, marginBottom: Spacing.sm },
  heroSubtitle: { fontSize: FontSize.sm, color: Colors.textSecondary, lineHeight: 20, marginBottom: Spacing.base },
  heroStats: { flexDirection: 'row', gap: Spacing.md },
  heroStat: {
    flex: 1,
    backgroundColor: Colors.white,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    alignItems: 'center',
    ...Shadows.small,
  },
  heroStatIcon: { fontSize: 20, marginBottom: 4 },
  heroStatValue: { fontSize: FontSize.lg, fontWeight: FontWeight.bold, color: Colors.primary },
  heroStatLabel: { fontSize: FontSize.xs, color: Colors.textTertiary },
  howItWorks: { backgroundColor: Colors.white, padding: Spacing.base, marginVertical: Spacing.sm },
  howTitle: { fontSize: FontSize.base, fontWeight: FontWeight.bold, color: Colors.textPrimary, marginBottom: Spacing.base },
  stepsRow: { flexDirection: 'row', alignItems: 'center' },
  stepItem: { flex: 1, alignItems: 'center', position: 'relative' },
  stepCircle: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: Colors.primaryPale,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.sm,
  },
  stepIcon: { fontSize: 22 },
  stepLabel: { fontSize: FontSize.xs, color: Colors.textSecondary, textAlign: 'center' },
  stepLine: {
    position: 'absolute',
    top: 25,
    right: 0,
    width: '50%',
    height: 2,
    backgroundColor: Colors.primaryPale,
  },
  tabsRow: {
    flexDirection: 'row',
    padding: Spacing.base,
    backgroundColor: Colors.white,
    gap: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  tab: {
    flex: 1,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.lg,
    alignItems: 'center',
    backgroundColor: Colors.background,
    borderWidth: 1.5,
    borderColor: Colors.border,
  },
  tabActive: { backgroundColor: Colors.primaryPale, borderColor: Colors.primary },
  tabLabel: { fontSize: FontSize.sm, fontWeight: FontWeight.semiBold, color: Colors.textSecondary },
  tabLabelActive: { color: Colors.primary },
  listContent: { padding: Spacing.base, paddingBottom: 100 },
  card: {
    backgroundColor: Colors.white,
    borderRadius: BorderRadius.xl,
    overflow: 'hidden',
    marginBottom: Spacing.base,
    ...Shadows.medium,
  },
  cardImage: { width: '100%', height: 180, resizeMode: 'cover' },
  cardOverlay: { ...StyleSheet.absoluteFill, top: 80 },
  durationBadge: {
    position: 'absolute',
    top: Spacing.base,
    right: Spacing.base,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(0,0,0,0.5)',
    paddingHorizontal: Spacing.md,
    paddingVertical: 4,
    borderRadius: BorderRadius.full,
  },
  durationText: { fontSize: FontSize.xs, color: Colors.white, fontWeight: FontWeight.medium },
  cardContent: { padding: Spacing.base },
  cardName: { fontSize: FontSize.lg, fontWeight: FontWeight.bold, color: Colors.textPrimary, marginBottom: Spacing.sm },
  includesSection: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm, marginTop: Spacing.md, marginBottom: Spacing.md },
  includeChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Colors.primaryPale,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: BorderRadius.full,
  },
  includeText: { fontSize: FontSize.xs, color: Colors.primary },
  moreIncludes: { fontSize: FontSize.xs, color: Colors.textTertiary, alignSelf: 'center' },
  cardFooter: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  priceLabel: { fontSize: FontSize.xs, color: Colors.textTertiary },
  price: { fontSize: FontSize.xl, fontWeight: FontWeight.bold, color: Colors.primary },
  bookBtn: {
    backgroundColor: Colors.primary,
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.lg,
  },
  bookBtnText: { color: Colors.white, fontSize: FontSize.base, fontWeight: FontWeight.bold },
});
