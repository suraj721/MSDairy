import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Image,
  Alert,
  Linking,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { Colors, FontSize, FontWeight, Spacing, BorderRadius, Shadows } from '../../constants';
import { Header } from '../../components/common/Header';
import { pets } from '../../data/pets';
import { Pet } from '../../types';
import { petsApi } from '../../services/api';
import { Skeleton } from '../../components/common/SkeletonLoader';

const PET_FILTER_TABS = [
  { id: 'all', label: 'All', emoji: '🐾' },
  { id: 'dog', label: 'Dogs', emoji: '🐕' },
  { id: 'cat', label: 'Cats', emoji: '🐈' },
  { id: 'bird', label: 'Birds', emoji: '🦜' },
];

interface Props {
  navigation: any;
}

export const PetAdoptionScreen: React.FC<Props> = ({ navigation }) => {
  const [activeFilter, setActiveFilter] = useState('all');
  const [petsList, setPetsList] = useState<Pet[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadPets = async () => {
    try {
      const { data } = await petsApi.list();
      setPetsList(data);
    } catch {
      // Offline fallback
      setPetsList(pets);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPets();
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadPets();
    setRefreshing(false);
  };

  const filteredPets = activeFilter === 'all'
    ? petsList
    : petsList.filter(p => p.type === activeFilter);

  const handleContact = (pet: Pet) => {
    const phone = pet.ownerPhone || '+91 90000 00000';
    Alert.alert(
      `Contact About ${pet.name}`,
      `Get in touch with ${pet.ownerName || 'Caretaker'}`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Call Now', onPress: () => Linking.openURL(`tel:${phone}`) },
        { text: 'WhatsApp', onPress: () => {
          const text = `Hi, I am interested in adopting ${pet.name} (${pet.breed}) from MS Dairy Pet Adoption.`;
          Linking.openURL(`http://api.whatsapp.com/send?phone=${phone}&text=${encodeURIComponent(text)}`);
        }},
      ]
    );
  };

  const PetCard = ({ pet }: { pet: Pet }) => (
    <TouchableOpacity
      style={styles.petCard}
      onPress={() => navigation.navigate('PetDetail', { petId: pet.id })}
      activeOpacity={0.9}
    >
      <View style={styles.petImageWrapper}>
        <Image source={{ uri: pet.image }} style={styles.petImage} />
        <LinearGradient colors={['transparent', 'rgba(0,0,0,0.5)']} style={styles.petImageOverlay} />
        <View style={styles.petGenderBadge}>
          <Ionicons
            name={pet.gender === 'Male' ? 'male' : 'female'}
            size={12}
            color={Colors.white}
          />
          <Text style={styles.petGenderText}>{pet.gender}</Text>
        </View>
        {pet.vaccinated && (
          <View style={styles.vaccinatedBadge}>
            <Text style={styles.vaccinatedText}>✓ Vaccinated</Text>
          </View>
        )}
      </View>

      <View style={styles.petInfo}>
        <View style={styles.petNameRow}>
          <Text style={styles.petName}>{pet.name}</Text>
          <View style={styles.petTypeBadge}>
            <Text style={styles.petTypeText}>
              {pet.type === 'dog' ? '🐕' : pet.type === 'cat' ? '🐈' : '🦜'}
            </Text>
          </View>
        </View>

        <Text style={styles.petBreed}>{pet.breed}</Text>

        <View style={styles.petDetails}>
          <View style={styles.petDetailChip}>
            <Ionicons name="calendar-outline" size={12} color={Colors.textTertiary} />
            <Text style={styles.petDetailText}>{pet.age}</Text>
          </View>
          {pet.size && (
            <View style={styles.petDetailChip}>
              <Ionicons name="resize-outline" size={12} color={Colors.textTertiary} />
              <Text style={styles.petDetailText}>{pet.size}</Text>
            </View>
          )}
          <View style={styles.petDetailChip}>
            <Ionicons name="location-outline" size={12} color={Colors.textTertiary} />
            <Text style={styles.petDetailText}>{pet.location.split(',')[0]}</Text>
          </View>
        </View>

        {pet.goodWith && (
          <View style={styles.goodWithRow}>
            <Text style={styles.goodWithLabel}>Good with: </Text>
            <Text style={styles.goodWithText}>{pet.goodWith.join(', ')}</Text>
          </View>
        )}

        <View style={styles.petCardFooter}>
          <View>
            <Text style={styles.adoptionFeeLabel}>Adoption Fee</Text>
            <Text style={styles.adoptionFee}>
              {pet.adoptionFee === 0 ? 'FREE' : `₹${pet.adoptionFee}`}
            </Text>
          </View>
          <TouchableOpacity
            style={styles.contactBtn}
            onPress={() => handleContact(pet)}
          >
            <Ionicons name="call" size={16} color={Colors.white} />
            <Text style={styles.contactBtnText}>Contact</Text>
          </TouchableOpacity>
        </View>
      </View>
    </TouchableOpacity>
  );

  const PetCardSkeleton = () => (
    <View style={styles.petCard}>
      <Skeleton height={200} borderRadius={0} />
      <View style={styles.petInfo}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8, alignItems: 'center' }}>
          <Skeleton width="45%" height={20} />
          <Skeleton width={36} height={36} borderRadius={18} />
        </View>
        <Skeleton width="60%" height={16} style={{ marginBottom: 12 }} />
        <View style={{ flexDirection: 'row', gap: 8, marginBottom: 16 }}>
          <Skeleton width={60} height={20} borderRadius={10} />
          <Skeleton width={80} height={20} borderRadius={10} />
          <Skeleton width={70} height={20} borderRadius={10} />
        </View>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <View style={{ gap: 4 }}>
            <Skeleton width={50} height={10} />
            <Skeleton width={70} height={20} />
          </View>
          <Skeleton width={90} height={36} borderRadius={8} />
        </View>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <Header title="Pet Adoption" onBack={() => navigation.goBack()} />

      {/* Hero */}
      <LinearGradient colors={['#E8F5E9', Colors.white]} style={styles.hero}>
        <Text style={styles.heroTitle}>Find Your Perfect Companion 🐾</Text>
        <Text style={styles.heroSubtitle}>Give a loving home to a pet in need</Text>
        <View style={styles.statsRow}>
          {[
            { label: 'Dogs', count: pets.filter(p => p.type === 'dog').length, emoji: '🐕' },
            { label: 'Cats', count: pets.filter(p => p.type === 'cat').length, emoji: '🐈' },
            { label: 'Birds', count: pets.filter(p => p.type === 'bird').length, emoji: '🦜' },
          ].map(stat => (
            <View key={stat.label} style={styles.statItem}>
              <Text style={styles.statEmoji}>{stat.emoji}</Text>
              <Text style={styles.statCount}>{stat.count}</Text>
              <Text style={styles.statLabel}>{stat.label}</Text>
            </View>
          ))}
        </View>
      </LinearGradient>

      {/* Filter Tabs */}
      <View style={styles.filtersRow}>
        {PET_FILTER_TABS.map(tab => (
          <TouchableOpacity
            key={tab.id}
            style={[styles.filterTab, activeFilter === tab.id && styles.filterTabActive]}
            onPress={() => setActiveFilter(tab.id)}
          >
            <Text style={styles.filterEmoji}>{tab.emoji}</Text>
            <Text style={[styles.filterLabel, activeFilter === tab.id && styles.filterLabelActive]}>
              {tab.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Pet List */}
      {loading ? (
        <FlatList
          data={[1, 2]}
          renderItem={() => <PetCardSkeleton />}
          keyExtractor={item => String(item)}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        />
      ) : (
        <FlatList
          data={filteredPets}
          renderItem={({ item }) => <PetCard pet={item} />}
          keyExtractor={item => item.id}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.primary} />
          }
        />
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  hero: {
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.base,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  heroTitle: { fontSize: FontSize.xl, fontWeight: FontWeight.bold, color: Colors.textPrimary },
  heroSubtitle: { fontSize: FontSize.sm, color: Colors.textSecondary, marginBottom: Spacing.base },
  statsRow: { flexDirection: 'row', gap: Spacing.base },
  statItem: { alignItems: 'center', backgroundColor: Colors.white, borderRadius: BorderRadius.lg, padding: Spacing.md, flex: 1, ...Shadows.small },
  statEmoji: { fontSize: 24, marginBottom: 4 },
  statCount: { fontSize: FontSize.xl, fontWeight: FontWeight.bold, color: Colors.primary },
  statLabel: { fontSize: FontSize.xs, color: Colors.textSecondary },
  filtersRow: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.md,
    backgroundColor: Colors.white,
    gap: Spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  filterTab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.lg,
    backgroundColor: Colors.background,
    borderWidth: 1.5,
    borderColor: Colors.border,
  },
  filterTabActive: { backgroundColor: Colors.primaryPale, borderColor: Colors.primary },
  filterEmoji: { fontSize: 16 },
  filterLabel: { fontSize: FontSize.sm, fontWeight: FontWeight.semiBold, color: Colors.textSecondary },
  filterLabelActive: { color: Colors.primary },
  listContent: { padding: Spacing.base, paddingBottom: 100 },
  petCard: {
    backgroundColor: Colors.white,
    borderRadius: BorderRadius.xl,
    overflow: 'hidden',
    marginBottom: Spacing.base,
    ...Shadows.medium,
  },
  petImageWrapper: { position: 'relative' },
  petImage: { width: '100%', height: 200, resizeMode: 'cover' },
  petImageOverlay: { ...StyleSheet.absoluteFill },
  petGenderBadge: {
    position: 'absolute',
    top: Spacing.base,
    right: Spacing.base,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(0,0,0,0.45)',
    paddingHorizontal: Spacing.md,
    paddingVertical: 4,
    borderRadius: BorderRadius.full,
  },
  petGenderText: { fontSize: FontSize.xs, color: Colors.white, fontWeight: FontWeight.medium },
  vaccinatedBadge: {
    position: 'absolute',
    bottom: Spacing.base,
    left: Spacing.base,
    backgroundColor: Colors.success,
    paddingHorizontal: Spacing.md,
    paddingVertical: 4,
    borderRadius: BorderRadius.full,
  },
  vaccinatedText: { fontSize: FontSize.xs, color: Colors.white, fontWeight: FontWeight.bold },
  petInfo: { padding: Spacing.base },
  petNameRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 },
  petName: { fontSize: FontSize.xl, fontWeight: FontWeight.bold, color: Colors.textPrimary },
  petTypeBadge: { width: 36, height: 36, borderRadius: 18, backgroundColor: Colors.background, alignItems: 'center', justifyContent: 'center' },
  petTypeText: { fontSize: 20 },
  petBreed: { fontSize: FontSize.base, color: Colors.textSecondary, marginBottom: Spacing.md },
  petDetails: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm, marginBottom: Spacing.md },
  petDetailChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Colors.background,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.full,
  },
  petDetailText: { fontSize: FontSize.xs, color: Colors.textSecondary },
  goodWithRow: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: Spacing.md },
  goodWithLabel: { fontSize: FontSize.sm, color: Colors.textTertiary },
  goodWithText: { fontSize: FontSize.sm, color: Colors.textSecondary, fontWeight: FontWeight.medium },
  petCardFooter: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  adoptionFeeLabel: { fontSize: FontSize.xs, color: Colors.textTertiary },
  adoptionFee: { fontSize: FontSize.xl, fontWeight: FontWeight.bold, color: Colors.primary },
  contactBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.primary,
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.lg,
  },
  contactBtnText: { color: Colors.white, fontSize: FontSize.base, fontWeight: FontWeight.bold },
});
