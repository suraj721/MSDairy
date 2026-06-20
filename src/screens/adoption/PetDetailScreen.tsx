import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  ActivityIndicator,
  Linking,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Colors, FontSize, FontWeight, Spacing, BorderRadius, Shadows } from '../../constants';
import { getPetById } from '../../data/pets';
import { petsApi } from '../../services/api';
import { Pet } from '../../types';

interface Props {
  route: any;
  navigation: any;
}

export const PetDetailScreen: React.FC<Props> = ({ route, navigation }) => {
  const { petId } = route.params;
  const [pet, setPet] = useState<Pet | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeImageIdx, setActiveImageIdx] = useState(0);

  useEffect(() => {
    // Dynamic fetch with static fallback
    petsApi.get(petId)
      .then((r) => setPet(r.data))
      .catch(() => {
        const staticPet = getPetById(petId);
        if (staticPet) setPet(staticPet);
      })
      .finally(() => setLoading(false));
  }, [petId]);

  const handleContact = (type: 'call' | 'whatsapp') => {
    if (!pet) return;
    const phone = pet.ownerPhone || '+91 90000 00000';
    if (type === 'call') {
      Linking.openURL(`tel:${phone}`).catch(() => {
        Alert.alert('Error', 'Unable to make phone call on this device.');
      });
    } else {
      const text = `Hi, I am interested in adopting ${pet.name} (${pet.breed}) listed on MS Dairy Pet Adoption.`;
      Linking.openURL(`http://api.whatsapp.com/send?phone=${phone}&text=${encodeURIComponent(text)}`).catch(() => {
        Alert.alert('Error', 'WhatsApp is not installed on this device.');
      });
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator color={Colors.primary} size="large" />
        <Text style={styles.loadingText}>Loading Pet Profile...</Text>
      </View>
    );
  }

  if (!pet) {
    return (
      <SafeAreaView style={styles.errorContainer}>
        <Text style={styles.errorText}>Pet profile not found.</Text>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Text style={styles.backBtnText}>Go Back</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  // Combine single image and extra images list safely
  const imageGallery = pet.images && pet.images.length > 0 ? pet.images : [pet.image];

  return (
    <View style={styles.container}>
      {/* Scrollable details */}
      <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {/* Large Image Header */}
        <View style={styles.imageContainer}>
          <Image source={{ uri: imageGallery[activeImageIdx] }} style={styles.petImage} />
          {/* Back button overlay */}
          <TouchableOpacity style={styles.backBtnOverlay} onPress={() => navigation.goBack()}>
            <Ionicons name="arrow-back" size={22} color={Colors.textPrimary} />
          </TouchableOpacity>
          {/* Share button overlay */}
          <TouchableOpacity style={styles.shareBtnOverlay}>
            <Ionicons name="share-social-outline" size={22} color={Colors.textPrimary} />
          </TouchableOpacity>

          {/* Dots Indicator */}
          {imageGallery.length > 1 && (
            <View style={styles.dotsRow}>
              {imageGallery.map((_, idx) => (
                <TouchableOpacity
                  key={idx}
                  style={[styles.dot, activeImageIdx === idx ? styles.dotActive : styles.dotInactive]}
                  onPress={() => setActiveImageIdx(idx)}
                />
              ))}
            </View>
          )}

          {/* Type tag overlay */}
          <View style={styles.typeTag}>
            <Text style={styles.typeTagText}>{pet.type.toUpperCase()}</Text>
          </View>
        </View>

        <View style={styles.metaSection}>
          {/* Header block */}
          <View style={styles.headerBlock}>
            <View>
              <Text style={styles.petName}>{pet.name}</Text>
              <Text style={styles.petBreed}>{pet.breed}</Text>
            </View>
            <View style={[styles.genderBadge, pet.gender === 'Male' ? styles.badgeMale : styles.badgeFemale]}>
              <Ionicons
                name={pet.gender === 'Male' ? 'male' : 'female'}
                size={14}
                color={pet.gender === 'Male' ? Colors.secondary : Colors.error}
              />
              <Text style={[styles.genderText, pet.gender === 'Male' ? styles.textMale : styles.textFemale]}>
                {pet.gender}
              </Text>
            </View>
          </View>

          {/* Location row */}
          <View style={styles.locationRow}>
            <Ionicons name="location-outline" size={16} color={Colors.textSecondary} />
            <Text style={styles.locationText}>{pet.location || 'Mumbai, Maharashtra'}</Text>
          </View>

          {/* Key attributes row */}
          <View style={styles.statsGrid}>
            <View style={styles.statBox}>
              <Text style={styles.statVal}>{pet.age}</Text>
              <Text style={styles.statLbl}>Age</Text>
            </View>
            <View style={styles.statBox}>
              <Text style={styles.statVal}>{pet.color || 'Mixed'}</Text>
              <Text style={styles.statLbl}>Color</Text>
            </View>
            <View style={styles.statBox}>
              <Text style={styles.statVal}>{pet.size || 'Medium'}</Text>
              <Text style={styles.statLbl}>Size</Text>
            </View>
          </View>

          {/* Health log section */}
          <Text style={styles.sectionTitle}>Medical Records</Text>
          <View style={styles.medicalLogs}>
            <View style={styles.healthItem}>
              <View style={[styles.healthIconWrapper, pet.vaccinated ? styles.healthActive : styles.healthInactive]}>
                <Ionicons name="shield-checkmark" size={20} color={pet.vaccinated ? Colors.primary : Colors.textTertiary} />
              </View>
              <View>
                <Text style={styles.healthTitle}>Vaccination</Text>
                <Text style={styles.healthStatus}>{pet.vaccinated ? 'Fully Vaccinated' : 'Pending'}</Text>
              </View>
            </View>

            <View style={styles.healthItem}>
              <View style={[styles.healthIconWrapper, pet.neutered ? styles.healthActive : styles.healthInactive]}>
                <Ionicons name="medical" size={20} color={pet.neutered ? Colors.primary : Colors.textTertiary} />
              </View>
              <View>
                <Text style={styles.healthTitle}>Neutered/Spayed</Text>
                <Text style={styles.healthStatus}>{pet.neutered ? 'Yes' : 'No'}</Text>
              </View>
            </View>
          </View>

          {/* About description */}
          <Text style={styles.sectionTitle}>About {pet.name}</Text>
          <Text style={styles.descriptionText}>{pet.description}</Text>

          {/* Good with tags */}
          {pet.goodWith && pet.goodWith.length > 0 && (
            <>
              <Text style={styles.sectionTitle}>Friendly With</Text>
              <View style={styles.tagsContainer}>
                {pet.goodWith.map((t) => (
                  <View key={t} style={styles.traitChip}>
                    <Text style={styles.traitText}>💚 {t}</Text>
                  </View>
                ))}
              </View>
            </>
          )}

          {/* Owner details card */}
          <View style={styles.ownerCard}>
            <View style={styles.ownerAvatar}>
              <Text style={styles.ownerAvatarChar}>{pet.ownerName ? pet.ownerName[0] : 'O'}</Text>
            </View>
            <View style={styles.ownerInfo}>
              <Text style={styles.ownerLabel}>Caretaker</Text>
              <Text style={styles.ownerName}>{pet.ownerName || 'MS Rescue Center'}</Text>
            </View>
          </View>
        </View>
      </ScrollView>

      {/* Floating Bottom Booking / Contact flow */}
      <View style={styles.contactBar}>
        <View>
          <Text style={styles.feeLabel}>Adoption fee</Text>
          <Text style={styles.feeVal}>{pet.adoptionFee === 0 ? 'FREE' : `₹${pet.adoptionFee}`}</Text>
        </View>
        <View style={styles.actionButtons}>
          <TouchableOpacity
            style={[styles.actionBtn, styles.callBtn]}
            onPress={() => handleContact('call')}
            activeOpacity={0.8}
          >
            <Ionicons name="call" size={18} color={Colors.secondary} />
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.actionBtn, styles.chatBtn]}
            onPress={() => handleContact('whatsapp')}
            activeOpacity={0.8}
          >
            <Ionicons name="logo-whatsapp" size={18} color={Colors.white} />
            <Text style={styles.chatBtnText}>Adopt</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.white },
  loadingContainer: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  loadingText: { marginTop: Spacing.sm, color: Colors.textSecondary, fontSize: FontSize.sm },
  errorContainer: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: Spacing.xl },
  errorText: { fontSize: FontSize.base, color: Colors.error, marginBottom: Spacing.base, fontWeight: FontWeight.bold },
  backBtn: { backgroundColor: Colors.primary, paddingHorizontal: Spacing.base, paddingVertical: Spacing.sm, borderRadius: BorderRadius.lg },
  backBtnText: { color: Colors.white, fontWeight: FontWeight.bold },
  scroll: { flex: 1 },
  scrollContent: { paddingBottom: 120 },
  imageContainer: { width: '100%', height: 350, backgroundColor: Colors.borderLight, position: 'relative' },
  petImage: { width: '100%', height: '100%', resizeMode: 'cover' },
  backBtnOverlay: {
    position: 'absolute',
    top: 50,
    left: 20,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.9)',
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadows.small,
  },
  shareBtnOverlay: {
    position: 'absolute',
    top: 50,
    right: 20,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.9)',
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadows.small,
  },
  dotsRow: {
    position: 'absolute',
    bottom: 20,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
  },
  dot: { height: 6, borderRadius: 3 },
  dotActive: { width: 16, backgroundColor: Colors.white },
  dotInactive: { width: 6, backgroundColor: 'rgba(255,255,255,0.5)' },
  typeTag: {
    position: 'absolute',
    top: 50,
    alignSelf: 'center',
    backgroundColor: 'rgba(0,0,0,0.6)',
    paddingHorizontal: Spacing.md,
    paddingVertical: 4,
    borderRadius: BorderRadius.md,
  },
  typeTagText: { color: Colors.white, fontSize: 10, fontWeight: FontWeight.bold, letterSpacing: 1 },
  metaSection: { padding: Spacing.base, borderTopLeftRadius: 28, borderTopRightRadius: 28, backgroundColor: Colors.white, marginTop: -20 },
  headerBlock: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 },
  petName: { fontSize: 26, fontWeight: FontWeight.extraBold, color: Colors.textPrimary },
  petBreed: { fontSize: FontSize.base, color: Colors.textSecondary, fontWeight: FontWeight.medium },
  genderBadge: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 10, paddingVertical: 5, borderRadius: BorderRadius.lg },
  badgeMale: { backgroundColor: Colors.secondaryPale },
  badgeFemale: { backgroundColor: Colors.accentPale },
  genderText: { fontSize: FontSize.xs, fontWeight: FontWeight.bold },
  textMale: { color: Colors.secondary },
  textFemale: { color: Colors.error },
  locationRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginBottom: Spacing.lg },
  locationText: { fontSize: FontSize.xs, color: Colors.textSecondary },
  statsGrid: { flexDirection: 'row', gap: Spacing.base, marginBottom: Spacing.xl },
  statBox: { flex: 1, backgroundColor: Colors.background, borderRadius: BorderRadius.xl, padding: Spacing.md, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: Colors.borderLight },
  statVal: { fontSize: FontSize.base, fontWeight: FontWeight.bold, color: Colors.textPrimary },
  statLbl: { fontSize: FontSize.xs, color: Colors.textTertiary, marginTop: 4 },
  sectionTitle: { fontSize: FontSize.base, fontWeight: FontWeight.bold, color: Colors.textPrimary, marginTop: Spacing.md, marginBottom: Spacing.md },
  medicalLogs: { flexDirection: 'row', gap: Spacing.base, marginBottom: Spacing.sm },
  healthItem: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, backgroundColor: Colors.cream, padding: Spacing.md, borderRadius: BorderRadius.xl, borderWidth: 1, borderColor: '#FFE8D6' },
  healthIconWrapper: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  healthActive: { backgroundColor: Colors.primaryPale },
  healthInactive: { backgroundColor: 'rgba(155, 163, 175, 0.1)' },
  healthTitle: { fontSize: FontSize.xs, color: Colors.textSecondary, fontWeight: FontWeight.semiBold },
  healthStatus: { fontSize: 11, color: Colors.textTertiary, marginTop: 1 },
  descriptionText: { fontSize: FontSize.sm, color: Colors.textSecondary, lineHeight: 22, marginBottom: Spacing.sm },
  tagsContainer: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: Spacing.base },
  traitChip: { backgroundColor: Colors.background, paddingHorizontal: 12, paddingVertical: 6, borderRadius: BorderRadius.lg },
  traitText: { fontSize: FontSize.xs, color: Colors.textSecondary, fontWeight: FontWeight.medium },
  ownerCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.background, borderRadius: BorderRadius.xl, padding: Spacing.base, marginTop: Spacing.md, borderStyle: 'dashed', borderWidth: 1, borderColor: Colors.textTertiary },
  ownerAvatar: { width: 44, height: 44, borderRadius: 22, backgroundColor: Colors.primary, alignItems: 'center', justifyContent: 'center' },
  ownerAvatarChar: { color: Colors.white, fontWeight: FontWeight.bold, fontSize: FontSize.base },
  ownerInfo: { marginLeft: Spacing.md },
  ownerLabel: { fontSize: 10, color: Colors.textTertiary, textTransform: 'uppercase', letterSpacing: 0.5 },
  ownerName: { fontSize: FontSize.sm, fontWeight: FontWeight.bold, color: Colors.textPrimary, marginTop: 2 },
  contactBar: {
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
  feeLabel: { fontSize: FontSize.xs, color: Colors.textSecondary },
  feeVal: { fontSize: FontSize.xl, fontWeight: FontWeight.bold, color: Colors.primary },
  actionButtons: { flexDirection: 'row', gap: Spacing.sm },
  actionBtn: { height: 48, borderRadius: BorderRadius.xl, alignItems: 'center', justifyContent: 'center' },
  callBtn: { width: 48, backgroundColor: Colors.secondaryPale, borderWidth: 1, borderColor: 'rgba(21, 101, 192, 0.2)' },
  chatBtn: { flexDirection: 'row', gap: 6, paddingHorizontal: Spacing.lg, backgroundColor: Colors.primary },
  chatBtnText: { color: Colors.white, fontWeight: FontWeight.bold, fontSize: FontSize.sm },
});
