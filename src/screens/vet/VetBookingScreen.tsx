import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Image,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Colors, FontSize, FontWeight, Spacing, BorderRadius, Shadows } from '../../constants';
import { Header } from '../../components/common/Header';
import { Button } from '../../components/common/Button';
import { RatingStars } from '../../components/common/RatingStars';
import { getVetById } from '../../data/pets';
import { vetsApi } from '../../services/api';

const DATES = (() => {
  const d = [];
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  for (let i = 0; i < 7; i++) {
    const date = new Date();
    date.setDate(date.getDate() + i);
    d.push({
      id: i.toString(),
      day: days[date.getDay()],
      date: date.getDate().toString(),
      month: months[date.getMonth()],
    });
  }
  return d;
})();

interface Props {
  navigation: any;
  route: any;
}

export const VetBookingScreen: React.FC<Props> = ({ navigation, route }) => {
  const { vetId } = route.params;
  const vet = getVetById(vetId);
  const [selectedDate, setSelectedDate] = useState(DATES[0].id);
  const [selectedSlot, setSelectedSlot] = useState('');
  const [petName, setPetName] = useState('');
  const [petType, setPetType] = useState('Dog');
  const [reason, setReason] = useState('');
  const [loading, setLoading] = useState(false);

  if (!vet) return null;

  const handleBook = async () => {
    if (!selectedSlot || !petName || !reason) {
      Alert.alert('Incomplete', 'Please fill all required fields');
      return;
    }
    setLoading(true);
    try {
      const selectedDateObj = DATES[parseInt(selectedDate)];
      await vetsApi.book({
        vetId: vet.id,
        vetName: vet.name,
        petName,
        petType,
        reason,
        date: `${selectedDateObj.day}, ${selectedDateObj.date} ${selectedDateObj.month}`,
        time: selectedSlot,
        fee: vet.fee,
      });
      Alert.alert(
        '✅ Appointment Booked!',
        `Your appointment with ${vet.name} is confirmed for ${selectedDateObj.day} at ${selectedSlot}`,
        [{ text: 'Done', onPress: () => navigation.goBack() }]
      );
    } catch (err: any) {
      Alert.alert('Booking failed', err?.response?.data?.error || 'Please try again');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <Header title="Book Appointment" onBack={() => navigation.goBack()} />

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 120 }}>
        {/* Vet Summary */}
        <View style={styles.vetCard}>
          <Image source={{ uri: vet.image }} style={styles.vetImage} />
          <View style={styles.vetInfo}>
            <Text style={styles.vetName}>{vet.name}</Text>
            <Text style={styles.vetSpec}>{vet.specialization}</Text>
            <RatingStars rating={vet.rating} reviewCount={vet.reviewCount} size={12} />
            <View style={styles.feeRow}>
              <Ionicons name="wallet-outline" size={14} color={Colors.primary} />
              <Text style={styles.feeText}>₹{vet.fee} per consultation</Text>
            </View>
          </View>
        </View>

        {/* Pet Details */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Pet Information</Text>

          <Text style={styles.fieldLabel}>Pet Name *</Text>
          <View style={styles.inputWrapper}>
            <TextInput
              style={styles.input}
              placeholder="Enter your pet's name"
              value={petName}
              onChangeText={setPetName}
              placeholderTextColor={Colors.textTertiary}
            />
          </View>

          <Text style={styles.fieldLabel}>Pet Type</Text>
          <View style={styles.petTypeRow}>
            {['Dog', 'Cat', 'Bird', 'Other'].map(type => (
              <TouchableOpacity
                key={type}
                style={[styles.typeChip, petType === type && styles.typeChipActive]}
                onPress={() => setPetType(type)}
              >
                <Text style={[styles.typeText, petType === type && styles.typeTextActive]}>
                  {type === 'Dog' ? '🐕' : type === 'Cat' ? '🐈' : type === 'Bird' ? '🦜' : '🐾'} {type}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={styles.fieldLabel}>Reason for Visit *</Text>
          <TextInput
            style={styles.reasonInput}
            placeholder="Describe your pet's symptoms or reason for visit..."
            value={reason}
            onChangeText={setReason}
            multiline
            numberOfLines={3}
            placeholderTextColor={Colors.textTertiary}
            textAlignVertical="top"
          />
        </View>

        {/* Select Date */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Select Date</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: Spacing.md }}>
            {DATES.map(d => (
              <TouchableOpacity
                key={d.id}
                style={[styles.dateCard, selectedDate === d.id && styles.dateCardActive]}
                onPress={() => setSelectedDate(d.id)}
              >
                <Text style={[styles.dateDay, selectedDate === d.id && styles.dateActive]}>{d.day}</Text>
                <Text style={[styles.dateNum, selectedDate === d.id && styles.dateActive]}>{d.date}</Text>
                <Text style={[styles.dateMonth, selectedDate === d.id && styles.dateActive]}>{d.month}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Available Slots */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Available Time Slots</Text>
          <View style={styles.slotsGrid}>
            {vet.availableSlots.map(slot => (
              <TouchableOpacity
                key={slot}
                style={[styles.slotChip, selectedSlot === slot && styles.slotChipActive]}
                onPress={() => setSelectedSlot(slot)}
              >
                <Text style={[styles.slotText, selectedSlot === slot && styles.slotTextActive]}>
                  {slot}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Consultation Type */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Consultation Type</Text>
          <View style={styles.consultTypes}>
            {[
              { icon: '🏥', label: 'Clinic Visit', desc: 'Visit our clinic' },
              { icon: '🏠', label: 'Home Visit', desc: '+₹200 extra' },
              { icon: '📱', label: 'Video Call', desc: 'Online consult' },
            ].map((type, i) => (
              <TouchableOpacity
                key={type.label}
                style={[styles.consultType, i === 0 && styles.consultTypeActive]}
              >
                <Text style={styles.consultTypeIcon}>{type.icon}</Text>
                <Text style={styles.consultTypeLabel}>{type.label}</Text>
                <Text style={styles.consultTypeDesc}>{type.desc}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </ScrollView>

      {/* Booking Bar */}
      <View style={styles.bookingBar}>
        <View>
          <Text style={styles.bookFee}>₹{vet.fee}</Text>
          <Text style={styles.bookLabel}>Consultation fee</Text>
        </View>
        <Button
          title="Confirm Appointment"
          onPress={handleBook}
          loading={loading}
          gradient
          style={styles.confirmBtn}
        />
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  vetCard: {
    flexDirection: 'row',
    backgroundColor: Colors.white,
    margin: Spacing.base,
    borderRadius: BorderRadius.xl,
    padding: Spacing.base,
    gap: Spacing.base,
    ...Shadows.small,
  },
  vetImage: { width: 70, height: 70, borderRadius: 35, resizeMode: 'cover' },
  vetInfo: { flex: 1 },
  vetName: { fontSize: FontSize.base, fontWeight: FontWeight.bold, color: Colors.textPrimary },
  vetSpec: { fontSize: FontSize.sm, color: Colors.secondary, marginBottom: Spacing.sm },
  feeRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: Spacing.sm },
  feeText: { fontSize: FontSize.sm, color: Colors.primary, fontWeight: FontWeight.semiBold },
  section: {
    backgroundColor: Colors.white,
    marginHorizontal: Spacing.base,
    marginBottom: Spacing.md,
    borderRadius: BorderRadius.xl,
    padding: Spacing.base,
    ...Shadows.small,
  },
  sectionTitle: { fontSize: FontSize.base, fontWeight: FontWeight.bold, color: Colors.textPrimary, marginBottom: Spacing.base },
  fieldLabel: { fontSize: FontSize.sm, color: Colors.textSecondary, fontWeight: FontWeight.semiBold, marginBottom: Spacing.sm, marginTop: Spacing.md },
  inputWrapper: {
    backgroundColor: Colors.background,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    borderWidth: 1.5,
    borderColor: Colors.border,
  },
  input: { fontSize: FontSize.base, color: Colors.textPrimary, padding: 0 },
  petTypeRow: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
  typeChip: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.lg,
    borderWidth: 1.5,
    borderColor: Colors.border,
    backgroundColor: Colors.background,
  },
  typeChipActive: { borderColor: Colors.primary, backgroundColor: Colors.primaryPale },
  typeText: { fontSize: FontSize.sm, color: Colors.textSecondary },
  typeTextActive: { color: Colors.primary, fontWeight: FontWeight.bold },
  reasonInput: {
    backgroundColor: Colors.background,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    fontSize: FontSize.base,
    color: Colors.textPrimary,
    borderWidth: 1.5,
    borderColor: Colors.border,
    minHeight: 80,
  },
  dateCard: {
    width: 60,
    alignItems: 'center',
    padding: Spacing.md,
    borderRadius: BorderRadius.xl,
    borderWidth: 1.5,
    borderColor: Colors.border,
    backgroundColor: Colors.background,
  },
  dateCardActive: { borderColor: Colors.primary, backgroundColor: Colors.primaryPale },
  dateDay: { fontSize: FontSize.xs, color: Colors.textTertiary },
  dateNum: { fontSize: FontSize.xl, fontWeight: FontWeight.bold, color: Colors.textPrimary },
  dateMonth: { fontSize: FontSize.xs, color: Colors.textTertiary },
  dateActive: { color: Colors.primary },
  slotsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
  slotChip: {
    width: '47%',
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.lg,
    borderWidth: 1.5,
    borderColor: Colors.border,
    backgroundColor: Colors.background,
    alignItems: 'center',
  },
  slotChipActive: { borderColor: Colors.primary, backgroundColor: Colors.primaryPale },
  slotText: { fontSize: FontSize.sm, color: Colors.textSecondary, fontWeight: FontWeight.medium },
  slotTextActive: { color: Colors.primary, fontWeight: FontWeight.bold },
  consultTypes: { flexDirection: 'row', gap: Spacing.md },
  consultType: {
    flex: 1,
    backgroundColor: Colors.background,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    alignItems: 'center',
    gap: 4,
    borderWidth: 1.5,
    borderColor: Colors.border,
  },
  consultTypeActive: { borderColor: Colors.primary, backgroundColor: Colors.primaryPale },
  consultTypeIcon: { fontSize: 24 },
  consultTypeLabel: { fontSize: FontSize.sm, fontWeight: FontWeight.semiBold, color: Colors.textPrimary },
  consultTypeDesc: { fontSize: FontSize.xs, color: Colors.textTertiary, textAlign: 'center' },
  bookingBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Colors.white,
    paddingHorizontal: Spacing.base,
    paddingTop: Spacing.base,
    paddingBottom: 34,
    borderTopWidth: 1,
    borderTopColor: Colors.borderLight,
    ...Shadows.large,
    gap: Spacing.base,
  },
  bookFee: { fontSize: FontSize.xl, fontWeight: FontWeight.bold, color: Colors.primary },
  bookLabel: { fontSize: FontSize.xs, color: Colors.textTertiary },
  confirmBtn: { flex: 1 },
});
