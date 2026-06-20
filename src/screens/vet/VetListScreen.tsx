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
import { vetsApi } from '../../services/api';
import { Veterinarian } from '../../types';
import { Skeleton } from '../../components/common/SkeletonLoader';

interface Props {
  navigation: any;
}

export const VetListScreen: React.FC<Props> = ({ navigation }) => {
  const [vets, setVets] = useState<Veterinarian[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadVets = async () => {
    try {
      const res = await vetsApi.list();
      setVets(res.data);
    } catch {
      // Offline fallback can be left to existing state or loaded from seed data if imported
      const staticVets = require('../../data/pets').veterinarians;
      if (staticVets) setVets(staticVets);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadVets();
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadVets();
    setRefreshing(false);
  };

  const VetCard = ({ vet }: { vet: Veterinarian }) => (
    <TouchableOpacity
      style={styles.vetCard}
      onPress={() => navigation.navigate('VetDetail', { vetId: vet.id })}
      activeOpacity={0.9}
    >
      <View style={styles.vetCardInner}>
        <Image source={{ uri: vet.image }} style={styles.vetImage} />
        <View style={styles.vetInfo}>
          <Text style={styles.vetName}>{vet.name}</Text>
          <Text style={styles.vetSpec}>{vet.specialization}</Text>
          <View style={styles.vetExpRow}>
            <Ionicons name="medal-outline" size={14} color={Colors.accent} />
            <Text style={styles.vetExp}>{vet.experience} experience</Text>
          </View>
          <RatingStars rating={vet.rating} reviewCount={vet.reviewCount} size={12} />
          <View style={styles.vetFooter}>
            <Text style={styles.consultFee}>₹{vet.fee}</Text>
            <Text style={styles.consultLabel}>/consultation</Text>
          </View>
        </View>
        <TouchableOpacity
          style={styles.bookVetBtn}
          onPress={() => navigation.navigate('VetBooking', { vetId: vet.id })}
        >
          <Text style={styles.bookVetText}>Book</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.availDays}>
        <Ionicons name="calendar-outline" size={13} color={Colors.textTertiary} />
        <Text style={styles.availText}>
          Available: {vet.availableDays.slice(0, 3).join(', ')}
          {vet.availableDays.length > 3 ? ` +${vet.availableDays.length - 3} more` : ''}
        </Text>
      </View>
    </TouchableOpacity>
  );

  const VetCardSkeleton = () => (
    <View style={styles.vetCard}>
      <View style={styles.vetCardInner}>
        <Skeleton width={80} height={80} borderRadius={40} />
        <View style={styles.vetInfo}>
          <Skeleton width="65%" height={16} style={{ marginBottom: 6 }} />
          <Skeleton width="45%" height={12} style={{ marginBottom: 8 }} />
          <Skeleton width="50%" height={12} style={{ marginBottom: 8 }} />
          <View style={{ flexDirection: 'row', gap: 4, marginVertical: 6 }}>
            {[1, 2, 3, 4, 5].map(i => <Ionicons key={i} name="star" size={10} color={Colors.divider} />)}
          </View>
          <Skeleton width="30%" height={14} style={{ marginTop: 6 }} />
        </View>
        <Skeleton width={50} height={30} borderRadius={8} />
      </View>
      <View style={styles.availDays}>
        <Skeleton width="70%" height={12} />
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <Header title="Vet Consultation" onBack={() => navigation.goBack()} />

      <FlatList
        data={loading ? ([1, 2] as any[]) : vets}
        renderItem={({ item }) => loading ? <VetCardSkeleton /> : <VetCard vet={item as Veterinarian} />}
        keyExtractor={item => loading ? String(item) : (item as Veterinarian).id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.primary} />
        }
        ListHeaderComponent={() => (
          <>
            {/* Hero */}
            <LinearGradient colors={['#E0F7FA', Colors.white]} style={styles.hero}>
              <Text style={styles.heroTitle}>Expert Vet Care 🩺</Text>
              <Text style={styles.heroSubtitle}>
                Book consultations with certified veterinarians. In-clinic & home visit options available.
              </Text>
              <View style={styles.featuresRow}>
                {[
                  { icon: '🏥', text: 'Clinic Visit' },
                  { icon: '🏠', text: 'Home Visit' },
                  { icon: '📱', text: 'Video Call' },
                ].map(f => (
                  <View key={f.text} style={styles.featureChip}>
                    <Text style={styles.featureIcon}>{f.icon}</Text>
                    <Text style={styles.featureText}>{f.text}</Text>
                  </View>
                ))}
              </View>
            </LinearGradient>

            {/* Emergency Banner */}
            <TouchableOpacity style={styles.emergencyBanner}>
              <LinearGradient colors={[Colors.error, '#FF6B6B']} style={styles.emergencyGrad}>
                <Ionicons name="call" size={20} color={Colors.white} />
                <View>
                  <Text style={styles.emergencyTitle}>🚨 24/7 Emergency Care</Text>
                  <Text style={styles.emergencySubtitle}>Call +91 98765 43210</Text>
                </View>
                <Ionicons name="chevron-forward" size={20} color={Colors.white} />
              </LinearGradient>
            </TouchableOpacity>

            <Text style={styles.sectionTitle}>Our Veterinarians</Text>
          </>
        )}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  hero: { padding: Spacing.base },
  heroTitle: { fontSize: FontSize.xl, fontWeight: FontWeight.bold, color: Colors.textPrimary, marginBottom: Spacing.sm },
  heroSubtitle: { fontSize: FontSize.sm, color: Colors.textSecondary, lineHeight: 20, marginBottom: Spacing.base },
  featuresRow: { flexDirection: 'row', gap: Spacing.md },
  featureChip: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.white,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    ...Shadows.small,
  },
  featureIcon: { fontSize: 18 },
  featureText: { fontSize: FontSize.sm, fontWeight: FontWeight.medium, color: Colors.textPrimary },
  emergencyBanner: { margin: Spacing.base },
  emergencyGrad: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    borderRadius: BorderRadius.xl,
    padding: Spacing.base,
  },
  emergencyTitle: { fontSize: FontSize.base, fontWeight: FontWeight.bold, color: Colors.white },
  emergencySubtitle: { fontSize: FontSize.sm, color: 'rgba(255,255,255,0.85)' },
  sectionTitle: {
    fontSize: FontSize.lg,
    fontWeight: FontWeight.bold,
    color: Colors.textPrimary,
    paddingHorizontal: Spacing.base,
    marginBottom: Spacing.md,
  },
  listContent: { paddingBottom: 100 },
  vetCard: {
    backgroundColor: Colors.white,
    marginHorizontal: Spacing.base,
    marginBottom: Spacing.base,
    borderRadius: BorderRadius.xl,
    padding: Spacing.base,
    ...Shadows.medium,
  },
  vetCardInner: { flexDirection: 'row', gap: Spacing.md, marginBottom: Spacing.md },
  vetImage: { width: 80, height: 80, borderRadius: 40, resizeMode: 'cover' },
  vetInfo: { flex: 1 },
  vetName: { fontSize: FontSize.base, fontWeight: FontWeight.bold, color: Colors.textPrimary },
  vetSpec: { fontSize: FontSize.sm, color: Colors.secondary, fontWeight: FontWeight.medium, marginBottom: Spacing.sm },
  vetExpRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginBottom: Spacing.sm },
  vetExp: { fontSize: FontSize.xs, color: Colors.textSecondary },
  vetFooter: { flexDirection: 'row', alignItems: 'baseline', gap: 4, marginTop: Spacing.sm },
  consultFee: { fontSize: FontSize.lg, fontWeight: FontWeight.bold, color: Colors.primary },
  consultLabel: { fontSize: FontSize.xs, color: Colors.textTertiary },
  bookVetBtn: {
    backgroundColor: Colors.primary,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.lg,
    alignSelf: 'flex-start',
  },
  bookVetText: { color: Colors.white, fontSize: FontSize.sm, fontWeight: FontWeight.bold },
  availDays: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.background,
    padding: Spacing.md,
    borderRadius: BorderRadius.lg,
  },
  availText: { fontSize: FontSize.xs, color: Colors.textSecondary, flex: 1 },
});
