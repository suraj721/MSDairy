import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Colors, FontSize, FontWeight, Spacing, BorderRadius, Shadows } from '../../constants';
import { RatingStars } from '../../components/common/RatingStars';
import { getVetById } from '../../data/pets';
import { vetsApi } from '../../services/api';
import { Veterinarian } from '../../types';

interface Props {
  route: any;
  navigation: any;
}

export const VetDetailScreen: React.FC<Props> = ({ route, navigation }) => {
  const { vetId } = route.params;
  const [vet, setVet] = useState<Veterinarian | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Dynamic fetch with static fallback
    vetsApi.get(vetId)
      .then((r) => setVet(r.data))
      .catch(() => {
        // Fallback to static offline data
        const staticVet = getVetById(vetId);
        if (staticVet) setVet(staticVet);
      })
      .finally(() => setLoading(false));
  }, [vetId]);

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator color={Colors.primary} size="large" />
        <Text style={styles.loadingText}>Loading Vet Profile...</Text>
      </View>
    );
  }

  if (!vet) {
    return (
      <SafeAreaView style={styles.errorContainer}>
        <Text style={styles.errorText}>Veterinarian not found.</Text>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Text style={styles.backBtnText}>Go Back</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Custom Navigation Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.iconBtn} onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color={Colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Vet Profile</Text>
        <TouchableOpacity style={styles.iconBtn}>
          <Ionicons name="share-outline" size={24} color={Colors.textPrimary} />
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {/* Profile Card */}
        <View style={styles.profileCard}>
          <Image source={{ uri: vet.image }} style={styles.vetImage} resizeMode="cover" />
          <View style={styles.vetMeta}>
            <Text style={styles.vetName}>{vet.name}</Text>
            <Text style={styles.vetSpec}>{vet.specialization}</Text>
            <View style={styles.clinicRow}>
              <Ionicons name="business" size={16} color={Colors.textSecondary} />
              <Text style={styles.clinicName}>{vet.clinic || 'MS Dairy Pet Clinic'}</Text>
            </View>
            <View style={styles.ratingRow}>
              <RatingStars rating={vet.rating} reviewCount={vet.reviewCount} size={14} />
            </View>
          </View>
        </View>

        {/* Experience & Consult Fee stats */}
        <View style={styles.statsRow}>
          <View style={styles.statBox}>
            <Text style={styles.statVal}>{vet.experience}</Text>
            <Text style={styles.statLbl}>Experience</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statBox}>
            <Text style={styles.statVal}>₹{vet.fee}</Text>
            <Text style={styles.statLbl}>Consultation Fee</Text>
          </View>
        </View>

        {/* Qualifications */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Qualifications</Text>
          <View style={styles.qualList}>
            {vet.qualifications?.map((q, idx) => (
              <View key={idx} style={styles.qualItem}>
                <Ionicons name="school" size={16} color={Colors.primary} style={styles.qualIcon} />
                <Text style={styles.qualText}>{q}</Text>
              </View>
            )) || (
              <View style={styles.qualItem}>
                <Ionicons name="school" size={16} color={Colors.primary} style={styles.qualIcon} />
                <Text style={styles.qualText}>BVSc & AH Graduate</Text>
              </View>
            )}
          </View>
        </View>

        {/* About */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>About Doctor</Text>
          <Text style={styles.aboutText}>{vet.about}</Text>
        </View>

        {/* Availability */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Working Days</Text>
          <View style={styles.daysContainer}>
            {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].map((day) => {
              const active = vet.availableDays.includes(day);
              return (
                <View
                  key={day}
                  style={[
                    styles.dayChip,
                    active ? styles.dayChipActive : styles.dayChipInactive,
                  ]}
                >
                  <Text style={[styles.dayText, active ? styles.dayTextActive : styles.dayTextInactive]}>
                    {day.substring(0, 3)}
                  </Text>
                </View>
              );
            })}
          </View>
        </View>

        {/* Available slots snapshot */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Sample Availability Slots</Text>
          <View style={styles.slotsRow}>
            {vet.availableSlots?.map((slot) => (
              <View key={slot} style={styles.slotChip}>
                <Ionicons name="time-outline" size={12} color={Colors.textSecondary} />
                <Text style={styles.slotText}>{slot}</Text>
              </View>
            )) || <Text style={styles.noSlotsText}>Refer booking flow for exact timings.</Text>}
          </View>
        </View>
      </ScrollView>

      {/* Booking Floating Bar */}
      <View style={styles.bookingBar}>
        <View>
          <Text style={styles.priceLabel}>Consultation fee</Text>
          <Text style={styles.priceVal}>₹{vet.fee}</Text>
        </View>
        <TouchableOpacity
          style={styles.bookBtn}
          onPress={() => navigation.navigate('VetBooking', { vetId: vet.id })}
          activeOpacity={0.8}
        >
          <Text style={styles.bookText}>Book Appointment</Text>
          <Ionicons name="chevron-forward" size={16} color={Colors.white} />
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  loadingContainer: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  loadingText: { marginTop: Spacing.sm, color: Colors.textSecondary, fontSize: FontSize.sm },
  errorContainer: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: Spacing.xl },
  errorText: { fontSize: FontSize.base, color: Colors.error, marginBottom: Spacing.base, fontWeight: FontWeight.bold },
  backBtn: { backgroundColor: Colors.primary, paddingHorizontal: Spacing.base, paddingVertical: Spacing.sm, borderRadius: BorderRadius.lg },
  backBtnText: { color: Colors.white, fontWeight: FontWeight.bold },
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
  headerTitle: { fontSize: FontSize.base, fontWeight: FontWeight.bold, color: Colors.textPrimary, flex: 1, textAlign: 'center' },
  iconBtn: { padding: Spacing.sm },
  scroll: { flex: 1 },
  scrollContent: { padding: Spacing.base, paddingBottom: 120 },
  profileCard: {
    flexDirection: 'row',
    backgroundColor: Colors.white,
    borderRadius: BorderRadius.xl,
    padding: Spacing.base,
    marginBottom: Spacing.base,
    ...Shadows.small,
  },
  vetImage: { width: 90, height: 90, borderRadius: BorderRadius.xl },
  vetMeta: { flex: 1, marginLeft: Spacing.base },
  vetName: { fontSize: FontSize.lg, fontWeight: FontWeight.bold, color: Colors.textPrimary, marginBottom: 4 },
  vetSpec: { fontSize: FontSize.sm, color: Colors.secondary, fontWeight: FontWeight.semiBold, marginBottom: 6 },
  clinicRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 8 },
  clinicName: { fontSize: FontSize.xs, color: Colors.textSecondary },
  ratingRow: { marginTop: 2 },
  statsRow: {
    flexDirection: 'row',
    backgroundColor: Colors.white,
    borderRadius: BorderRadius.xl,
    paddingVertical: Spacing.base,
    marginBottom: Spacing.base,
    ...Shadows.small,
  },
  statBox: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  statVal: { fontSize: FontSize.base, fontWeight: FontWeight.bold, color: Colors.textPrimary },
  statLbl: { fontSize: FontSize.xs, color: Colors.textTertiary, marginTop: 4 },
  statDivider: { width: 1, height: '60%', backgroundColor: Colors.divider, alignSelf: 'center' },
  section: {
    backgroundColor: Colors.white,
    borderRadius: BorderRadius.xl,
    padding: Spacing.base,
    marginBottom: Spacing.base,
    ...Shadows.small,
  },
  sectionTitle: { fontSize: FontSize.base, fontWeight: FontWeight.bold, color: Colors.textPrimary, marginBottom: Spacing.sm },
  qualList: { gap: Spacing.sm },
  qualItem: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  qualIcon: { marginTop: 1 },
  qualText: { fontSize: FontSize.sm, color: Colors.textSecondary, flex: 1 },
  aboutText: { fontSize: FontSize.sm, color: Colors.textSecondary, lineHeight: 22 },
  daysContainer: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  dayChip: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: BorderRadius.md, borderWidth: 1 },
  dayChipActive: { backgroundColor: Colors.primaryPale, borderColor: 'rgba(26, 127, 75, 0.2)' },
  dayChipInactive: { backgroundColor: Colors.background, borderColor: Colors.borderLight },
  dayText: { fontSize: FontSize.xs, fontWeight: FontWeight.bold },
  dayTextActive: { color: Colors.primary },
  dayTextInactive: { color: Colors.textTertiary },
  slotsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  slotChip: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: Colors.background, borderRadius: BorderRadius.md, paddingHorizontal: 8, paddingVertical: 5 },
  slotText: { fontSize: FontSize.xs, color: Colors.textSecondary },
  noSlotsText: { fontSize: FontSize.xs, color: Colors.textTertiary },
  bookingBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: Colors.white,
    padding: Spacing.base,
    borderTopWidth: 1,
    borderTopColor: Colors.borderLight,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    ...Shadows.large,
  },
  priceLabel: { fontSize: FontSize.xs, color: Colors.textSecondary },
  priceVal: { fontSize: FontSize.xl, fontWeight: FontWeight.bold, color: Colors.primary },
  bookBtn: {
    backgroundColor: Colors.primary,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.xl,
  },
  bookText: { color: Colors.white, fontWeight: FontWeight.bold, fontSize: FontSize.sm },
});
