import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Modal,
  TextInput,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Colors, FontSize, FontWeight, Spacing, BorderRadius, Shadows } from '../../constants';
import { useAuthStore } from '../../store/authStore';
import { usersApi } from '../../services/api';
import { Address } from '../../types';

interface Props {
  navigation: any;
}

export const AddressesScreen: React.FC<Props> = ({ navigation }) => {
  const { user, updateUser } = useAuthStore();
  const [modalVisible, setModalVisible] = useState(false);
  const [saving, setSaving] = useState(false);

  // Form states
  const [label, setLabel] = useState<'Home' | 'Work' | 'Other'>('Home');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [line1, setLine1] = useState('');
  const [line2, setLine2] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [pincode, setPincode] = useState('');
  const [isDefault, setIsDefault] = useState(false);

  const addresses = user?.addresses || [];

  const handleSetDefault = async (addressId: string) => {
    const updated = addresses.map((a) => ({
      ...a,
      isDefault: a.id === addressId,
    }));
    await syncAddressesWithBackend(updated, 'Default address updated.');
  };

  const handleDelete = (addressId: string) => {
    Alert.alert('Confirm Delete', 'Are you sure you want to delete this address?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          const updated = addresses.filter((a) => a.id !== addressId);
          // If the deleted address was default and we still have other addresses, make the first one default
          if (addresses.find((a) => a.id === addressId)?.isDefault && updated.length > 0) {
            updated[0].isDefault = true;
          }
          await syncAddressesWithBackend(updated, 'Address deleted.');
        },
      },
    ]);
  };

  const handleAddAddress = async () => {
    if (!fullName.trim() || !phone.trim() || !line1.trim() || !city.trim() || !state.trim() || !pincode.trim()) {
      Alert.alert('Validation Error', 'Please fill in all required (*) fields.');
      return;
    }

    setSaving(true);
    const newAddress: Address = {
      id: `addr_${Date.now()}`,
      label,
      fullName,
      phone,
      line1,
      line2,
      city,
      state,
      pincode,
      isDefault: isDefault || addresses.length === 0,
    };

    // If new address is set to default, make all others non-default
    const updated = newAddress.isDefault
      ? [...addresses.map((a) => ({ ...a, isDefault: false })), newAddress]
      : [...addresses, newAddress];

    try {
      await syncAddressesWithBackend(updated, 'Address added successfully.');
      resetForm();
      setModalVisible(false);
    } catch {
      // Alert handled in sync helper
    } finally {
      setSaving(false);
    }
  };

  const syncAddressesWithBackend = async (newAddressesList: Address[], successMsg: string) => {
    try {
      const res = await usersApi.updateProfile({
        name: user?.name || '',
        phone: user?.phone || '',
        addresses: newAddressesList,
      });

      if (res.data) {
        const updatedUser = { ...user, ...res.data };
        await AsyncStorage.setItem('ms_user', JSON.stringify(updatedUser));
        updateUser(res.data);
        Alert.alert('Success', successMsg);
      }
    } catch (err: any) {
      const msg = err.response?.data?.error || 'Failed to update addresses list.';
      Alert.alert('Sync Failed', msg);
      throw err;
    }
  };

  const resetForm = () => {
    setLabel('Home');
    setFullName('');
    setPhone('');
    setLine1('');
    setLine2('');
    setCity('');
    setState('');
    setPincode('');
    setIsDefault(false);
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color={Colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Manage Addresses</Text>
        <View style={styles.headerPlaceholder} />
      </View>

      {/* Address List */}
      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {addresses.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Ionicons name="location-outline" size={64} color={Colors.textTertiary} />
            <Text style={styles.emptyText}>No saved addresses found.</Text>
            <Text style={styles.emptySubtext}>Add a delivery address to complete your checkout faster.</Text>
          </View>
        ) : (
          addresses.map((a) => (
            <View key={a.id} style={[styles.addressCard, a.isDefault && styles.addressCardDefault]}>
              <View style={styles.addressHeader}>
                <View style={styles.labelRow}>
                  <Ionicons
                    name={a.label === 'Home' ? 'home' : a.label === 'Work' ? 'briefcase' : 'location'}
                    size={16}
                    color={Colors.primary}
                  />
                  <Text style={styles.addressLabel}>{a.label}</Text>
                </View>
                {a.isDefault && (
                  <View style={styles.defaultBadge}>
                    <Text style={styles.defaultBadgeText}>DEFAULT</Text>
                  </View>
                )}
              </View>

              <Text style={styles.recipientName}>{a.fullName}</Text>
              <Text style={styles.recipientPhone}>📞 {a.phone}</Text>
              <Text style={styles.addressText}>
                {a.line1}
                {a.line2 ? `, ${a.line2}` : ''}
                {`\n`}
                {a.city}, {a.state} - {a.pincode}
              </Text>

              {/* Actions */}
              <View style={styles.actionsRow}>
                {!a.isDefault && (
                  <TouchableOpacity style={styles.actionLink} onPress={() => handleSetDefault(a.id)}>
                    <Text style={styles.actionLinkText}>Set as Default</Text>
                  </TouchableOpacity>
                )}
                <TouchableOpacity style={[styles.actionLink, styles.deleteLink]} onPress={() => handleDelete(a.id)}>
                  <Ionicons name="trash-outline" size={14} color={Colors.error} />
                  <Text style={[styles.actionLinkText, styles.deleteText]}>Delete</Text>
                </TouchableOpacity>
              </View>
            </View>
          ))
        )}
      </ScrollView>

      {/* Floating Add CTA */}
      <View style={styles.footer}>
        <TouchableOpacity
          style={styles.addBtn}
          onPress={() => {
            resetForm();
            setModalVisible(true);
          }}
          activeOpacity={0.8}
        >
          <Ionicons name="add" size={20} color={Colors.white} />
          <Text style={styles.addBtnText}>Add New Address</Text>
        </TouchableOpacity>
      </View>

      {/* Add Address Modal Form */}
      <Modal visible={modalVisible} animationType="slide" transparent>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Add Address</Text>
              <TouchableOpacity onPress={() => setModalVisible(false)} style={styles.closeBtn}>
                <Ionicons name="close" size={22} color={Colors.textPrimary} />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalForm} showsVerticalScrollIndicator={false} contentContainerStyle={styles.formContainer}>
              {/* Type selector */}
              <Text style={styles.formLabel}>Address Label</Text>
              <View style={styles.labelSelector}>
                {(['Home', 'Work', 'Other'] as const).map((type) => (
                  <TouchableOpacity
                    key={type}
                    style={[styles.selectorChip, label === type ? styles.selectorActive : styles.selectorInactive]}
                    onPress={() => setLabel(type)}
                  >
                    <Text style={[styles.selectorText, label === type ? styles.selectorActiveText : styles.selectorInactiveText]}>
                      {type}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              {/* Name */}
              <Text style={styles.formLabel}>Full Name *</Text>
              <TextInput style={styles.formInput} value={fullName} onChangeText={setFullName} placeholder="e.g. Priya Sharma" />

              {/* Phone */}
              <Text style={styles.formLabel}>Phone Number *</Text>
              <TextInput
                style={styles.formInput}
                value={phone}
                onChangeText={setPhone}
                placeholder="e.g. +91 98765 43210"
                keyboardType="phone-pad"
              />

              {/* Line 1 */}
              <Text style={styles.formLabel}>Address Line 1 *</Text>
              <TextInput style={styles.formInput} value={line1} onChangeText={setLine1} placeholder="Flat, House no., Building, Apartment" />

              {/* Line 2 */}
              <Text style={styles.formLabel}>Address Line 2</Text>
              <TextInput style={styles.formInput} value={line2} onChangeText={setLine2} placeholder="Area, Colony, Street, Sector" />

              {/* City & State row */}
              <View style={styles.formRow}>
                <View style={styles.halfCol}>
                  <Text style={styles.formLabel}>City *</Text>
                  <TextInput style={styles.formInput} value={city} onChangeText={setCity} placeholder="Mumbai" />
                </View>
                <View style={styles.halfCol}>
                  <Text style={styles.formLabel}>State *</Text>
                  <TextInput style={styles.formInput} value={state} onChangeText={setState} placeholder="Maharashtra" />
                </View>
              </View>

              {/* Pincode */}
              <Text style={styles.formLabel}>Pincode *</Text>
              <TextInput
                style={styles.formInput}
                value={pincode}
                onChangeText={setPincode}
                placeholder="400050"
                keyboardType="number-pad"
              />

              {/* Default switch option */}
              <TouchableOpacity style={styles.defaultOption} onPress={() => setIsDefault(!isDefault)}>
                <Ionicons
                  name={isDefault ? 'checkbox' : 'square-outline'}
                  size={20}
                  color={isDefault ? Colors.primary : Colors.textSecondary}
                />
                <Text style={styles.defaultOptionText}>Set as default delivery address</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.submitBtn} onPress={handleAddAddress} disabled={saving} activeOpacity={0.8}>
                {saving ? <ActivityIndicator color={Colors.white} size="small" /> : <Text style={styles.submitBtnText}>Add Address</Text>}
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>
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
  headerPlaceholder: { width: 32 },
  scroll: { flex: 1 },
  scrollContent: { padding: Spacing.base, paddingBottom: 100 },
  emptyContainer: { alignItems: 'center', justifyContent: 'center', marginTop: 80, paddingHorizontal: Spacing.xl },
  emptyText: { fontSize: FontSize.base, fontWeight: FontWeight.bold, color: Colors.textSecondary, marginTop: Spacing.md },
  emptySubtext: { fontSize: FontSize.xs, color: Colors.textTertiary, textAlign: 'center', marginTop: Spacing.xs },
  addressCard: {
    backgroundColor: Colors.white,
    borderRadius: BorderRadius.xl,
    padding: Spacing.base,
    marginBottom: Spacing.base,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadows.small,
  },
  addressCardDefault: { borderColor: Colors.primary },
  addressHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.sm },
  labelRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  addressLabel: { fontSize: FontSize.xs, fontWeight: FontWeight.bold, color: Colors.textPrimary },
  defaultBadge: { backgroundColor: Colors.primaryPale, paddingHorizontal: 8, paddingVertical: 3, borderRadius: BorderRadius.md },
  defaultBadgeText: { fontSize: 8, fontWeight: FontWeight.bold, color: Colors.primary },
  recipientName: { fontSize: FontSize.base, fontWeight: FontWeight.bold, color: Colors.textPrimary, marginBottom: 2 },
  recipientPhone: { fontSize: FontSize.xs, color: Colors.textSecondary, marginBottom: Spacing.sm },
  addressText: { fontSize: FontSize.sm, color: Colors.textSecondary, lineHeight: 20 },
  actionsRow: { flexDirection: 'row', justifyContent: 'flex-end', gap: Spacing.lg, marginTop: Spacing.base, paddingTop: Spacing.base, borderTopWidth: 1, borderTopColor: Colors.borderLight },
  actionLink: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  actionLinkText: { fontSize: FontSize.xs, fontWeight: FontWeight.bold, color: Colors.secondary },
  deleteLink: { paddingHorizontal: 4 },
  deleteText: { color: Colors.error },
  deleteIcon: { marginTop: 1 },
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: Colors.white,
    padding: Spacing.base,
    borderTopWidth: 1,
    borderTopColor: Colors.borderLight,
    ...Shadows.large,
  },
  addBtn: {
    backgroundColor: Colors.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    height: 48,
    borderRadius: BorderRadius.xl,
  },
  addBtnText: { color: Colors.white, fontWeight: FontWeight.bold, fontSize: FontSize.sm },
  modalBackdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalContent: { backgroundColor: Colors.white, borderTopLeftRadius: 28, borderTopRightRadius: 28, height: '85%' },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: Spacing.base, borderBottomWidth: 1, borderBottomColor: Colors.borderLight },
  modalTitle: { fontSize: FontSize.base, fontWeight: FontWeight.bold, color: Colors.textPrimary },
  closeBtn: { padding: 4 },
  modalForm: { flex: 1 },
  formContainer: { padding: Spacing.base, paddingBottom: 50 },
  formLabel: { fontSize: FontSize.xs, fontWeight: FontWeight.semiBold, color: Colors.textPrimary, marginBottom: Spacing.sm, marginTop: Spacing.sm },
  labelSelector: { flexDirection: 'row', gap: Spacing.sm, marginBottom: Spacing.sm },
  selectorChip: { flex: 1, height: 40, borderRadius: BorderRadius.lg, alignItems: 'center', justifyContent: 'center', borderWidth: 1 },
  selectorActive: { backgroundColor: Colors.primaryPale, borderColor: Colors.primary },
  selectorInactive: { backgroundColor: Colors.background, borderColor: Colors.border },
  selectorText: { fontSize: FontSize.xs, fontWeight: FontWeight.bold },
  selectorActiveText: { color: Colors.primary },
  selectorInactiveText: { color: Colors.textSecondary },
  formInput: { borderWidth: 1, borderColor: Colors.border, borderRadius: BorderRadius.lg, paddingHorizontal: Spacing.md, height: 44, color: Colors.textPrimary, fontSize: FontSize.sm, backgroundColor: Colors.white },
  formRow: { flexDirection: 'row', gap: Spacing.base },
  halfCol: { flex: 1 },
  defaultOption: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, marginVertical: Spacing.md },
  defaultOptionText: { fontSize: FontSize.xs, color: Colors.textSecondary },
  submitBtn: { backgroundColor: Colors.primary, height: 48, borderRadius: BorderRadius.xl, alignItems: 'center', justifyContent: 'center', marginTop: Spacing.base },
  submitBtnText: { color: Colors.white, fontWeight: FontWeight.bold, fontSize: FontSize.sm },
});
