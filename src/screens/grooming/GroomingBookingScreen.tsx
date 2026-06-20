import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Colors, FontSize, FontWeight, Spacing, BorderRadius, Shadows } from '../../constants';
import { Header } from '../../components/common/Header';
import { Button } from '../../components/common/Button';
import { getGroomingServiceById } from '../../data/pets';
import { groomingApi } from '../../services/api';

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
      full: date.toLocaleDateString(),
    });
  }
  return d;
})();

const TIMES = ['09:00 AM', '10:00 AM', '11:00 AM', '12:00 PM', '02:00 PM', '03:00 PM', '04:00 PM', '05:00 PM'];
const PET_TYPES = ['Dog', 'Cat', 'Bird', 'Other'];

interface Props {
  navigation: any;
  route: any;
}

export const GroomingBookingScreen: React.FC<Props> = ({ navigation, route }) => {
  const { serviceId } = route.params;
  const service = getGroomingServiceById(serviceId);
  const [selectedDate, setSelectedDate] = useState(DATES[0].id);
  const [selectedTime, setSelectedTime] = useState('');
  const [petName, setPetName] = useState('');
  const [petType, setPetType] = useState('Dog');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);

  if (!service) return null;

  const handleBook = async () => {
    if (!selectedTime) {
      Alert.alert('Select Time', 'Please select a time slot');
      return;
    }
    if (!petName) {
      Alert.alert('Pet Name', 'Please enter your pet\'s name');
      return;
    }
    setLoading(true);
    try {
      const d = DATES[parseInt(selectedDate)];
      await groomingApi.book({
        serviceId: service.id,
        serviceName: service.name,
        petName,
        petType,
        date: `${d.day}, ${d.date} ${d.month}`,
        time: selectedTime,
        notes,
        price: service.price,
      });
      Alert.alert(
        '✅ Booking Confirmed!',
        `${service.name} for ${petName} on ${d.day}, ${d.date} ${d.month} at ${selectedTime}`,
        [{ text: 'Great!', onPress: () => navigation.goBack() }]
      );
    } catch (err: any) {
      Alert.alert('Booking failed', err?.response?.data?.error || 'Please try again');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <Header title="Book Grooming" onBack={() => navigation.goBack()} />

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 120 }}>
        {/* Service Summary */}
        <View style={styles.serviceCard}>
          <Image source={{ uri: service.image }} style={styles.serviceImage} />
          <View style={styles.serviceInfo}>
            <Text style={styles.serviceName}>{service.name}</Text>
            <View style={styles.serviceRow}>
              <Ionicons name="time-outline" size={14} color={Colors.textTertiary} />
              <Text style={styles.serviceMeta}>{service.duration}</Text>
            </View>
            <View style={styles.serviceRow}>
              <Ionicons name="star" size={14} color={Colors.accent} />
              <Text style={styles.serviceMeta}>{service.rating} ({service.reviewCount} reviews)</Text>
            </View>
            <Text style={styles.servicePrice}>₹{service.price}</Text>
          </View>
        </View>

        {/* What's included */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Included in this service</Text>
          <View style={styles.includesList}>
            {service.includes.map((item, i) => (
              <View key={i} style={styles.includeItem}>
                <Ionicons name="checkmark-circle" size={18} color={Colors.primary} />
                <Text style={styles.includeText}>{item}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Pet Details */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Your Pet Details</Text>

          <Text style={styles.fieldLabel}>Pet Name</Text>
          <View style={styles.inputWrapper}>
            <Ionicons name="paw-outline" size={20} color={Colors.textTertiary} />
            <TextInput
              style={styles.input}
              placeholder="Enter pet's name"
              value={petName}
              onChangeText={setPetName}
              placeholderTextColor={Colors.textTertiary}
            />
          </View>

          <Text style={styles.fieldLabel}>Pet Type</Text>
          <View style={styles.petTypeRow}>
            {PET_TYPES.map(type => (
              <TouchableOpacity
                key={type}
                style={[styles.petTypeChip, petType === type && styles.petTypeChipActive]}
                onPress={() => setPetType(type)}
              >
                <Text style={[styles.petTypeText, petType === type && styles.petTypeTextActive]}>
                  {type === 'Dog' ? '🐕' : type === 'Cat' ? '🐈' : type === 'Bird' ? '🦜' : '🐾'} {type}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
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
                <Text style={[styles.dateDay, selectedDate === d.id && styles.dateDayActive]}>{d.day}</Text>
                <Text style={[styles.dateNum, selectedDate === d.id && styles.dateNumActive]}>{d.date}</Text>
                <Text style={[styles.dateMonth, selectedDate === d.id && styles.dateMonthActive]}>{d.month}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Select Time */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Select Time</Text>
          <View style={styles.timesGrid}>
            {TIMES.map(time => (
              <TouchableOpacity
                key={time}
                style={[styles.timeChip, selectedTime === time && styles.timeChipActive]}
                onPress={() => setSelectedTime(time)}
              >
                <Text style={[styles.timeText, selectedTime === time && styles.timeTextActive]}>
                  {time}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Notes */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Special Instructions (Optional)</Text>
          <TextInput
            style={styles.notesInput}
            placeholder="Any special requests or notes about your pet..."
            value={notes}
            onChangeText={setNotes}
            multiline
            numberOfLines={3}
            placeholderTextColor={Colors.textTertiary}
            textAlignVertical="top"
          />
        </View>
      </ScrollView>

      {/* Booking Bar */}
      <View style={styles.bookingBar}>
        <View>
          <Text style={styles.bookingTotal}>₹{service.price}</Text>
          <Text style={styles.bookingLabel}>Total amount</Text>
        </View>
        <Button
          title="Confirm Booking"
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
  serviceCard: {
    flexDirection: 'row',
    backgroundColor: Colors.white,
    margin: Spacing.base,
    borderRadius: BorderRadius.xl,
    overflow: 'hidden',
    gap: Spacing.md,
    padding: Spacing.md,
    ...Shadows.small,
  },
  serviceImage: { width: 90, height: 90, borderRadius: BorderRadius.lg, resizeMode: 'cover' },
  serviceInfo: { flex: 1 },
  serviceName: { fontSize: FontSize.base, fontWeight: FontWeight.bold, color: Colors.textPrimary, marginBottom: Spacing.sm },
  serviceRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginBottom: 4 },
  serviceMeta: { fontSize: FontSize.sm, color: Colors.textSecondary },
  servicePrice: { fontSize: FontSize.xl, fontWeight: FontWeight.bold, color: Colors.primary, marginTop: Spacing.sm },
  section: {
    backgroundColor: Colors.white,
    marginHorizontal: Spacing.base,
    marginBottom: Spacing.md,
    borderRadius: BorderRadius.xl,
    padding: Spacing.base,
    ...Shadows.small,
  },
  sectionTitle: { fontSize: FontSize.base, fontWeight: FontWeight.bold, color: Colors.textPrimary, marginBottom: Spacing.base },
  includesList: { gap: Spacing.sm },
  includeItem: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md },
  includeText: { fontSize: FontSize.sm, color: Colors.textSecondary, flex: 1 },
  fieldLabel: { fontSize: FontSize.sm, fontWeight: FontWeight.semiBold, color: Colors.textSecondary, marginBottom: Spacing.sm, marginTop: Spacing.md },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.background,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    gap: Spacing.md,
    borderWidth: 1.5,
    borderColor: Colors.border,
  },
  input: { flex: 1, fontSize: FontSize.base, color: Colors.textPrimary, padding: 0 },
  petTypeRow: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm, marginTop: Spacing.sm },
  petTypeChip: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.lg,
    borderWidth: 1.5,
    borderColor: Colors.border,
    backgroundColor: Colors.background,
  },
  petTypeChipActive: { borderColor: Colors.primary, backgroundColor: Colors.primaryPale },
  petTypeText: { fontSize: FontSize.sm, color: Colors.textSecondary, fontWeight: FontWeight.medium },
  petTypeTextActive: { color: Colors.primary, fontWeight: FontWeight.bold },
  dateCard: {
    width: 64,
    alignItems: 'center',
    padding: Spacing.md,
    borderRadius: BorderRadius.xl,
    borderWidth: 1.5,
    borderColor: Colors.border,
    backgroundColor: Colors.background,
  },
  dateCardActive: { borderColor: Colors.primary, backgroundColor: Colors.primaryPale },
  dateDay: { fontSize: FontSize.xs, color: Colors.textTertiary, fontWeight: FontWeight.medium },
  dateDayActive: { color: Colors.primary },
  dateNum: { fontSize: FontSize.xl, fontWeight: FontWeight.bold, color: Colors.textPrimary, marginVertical: 2 },
  dateNumActive: { color: Colors.primary },
  dateMonth: { fontSize: FontSize.xs, color: Colors.textTertiary },
  dateMonthActive: { color: Colors.primary },
  timesGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
  timeChip: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.lg,
    borderWidth: 1.5,
    borderColor: Colors.border,
    backgroundColor: Colors.background,
    width: '47%',
    alignItems: 'center',
  },
  timeChipActive: { borderColor: Colors.primary, backgroundColor: Colors.primaryPale },
  timeText: { fontSize: FontSize.sm, color: Colors.textSecondary, fontWeight: FontWeight.medium },
  timeTextActive: { color: Colors.primary, fontWeight: FontWeight.bold },
  notesInput: {
    backgroundColor: Colors.background,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    fontSize: FontSize.base,
    color: Colors.textPrimary,
    borderWidth: 1.5,
    borderColor: Colors.border,
    minHeight: 80,
  },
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
  bookingTotal: { fontSize: FontSize.xl, fontWeight: FontWeight.bold, color: Colors.primary },
  bookingLabel: { fontSize: FontSize.xs, color: Colors.textTertiary },
  confirmBtn: { flex: 1 },
});
