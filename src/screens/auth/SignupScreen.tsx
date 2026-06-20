import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { Colors, FontSize, FontWeight, Spacing, BorderRadius, Shadows } from '../../constants';
import { Button } from '../../components/common/Button';
import { useAuthStore } from '../../store/authStore';
import { authApi } from '../../services/api';

interface Props {
  onSignup: () => void;
  onLogin: () => void;
}

export const SignupScreen: React.FC<Props> = ({ onSignup, onLogin }) => {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const { loginWithData } = useAuthStore();

  const handleSignup = async () => {
    if (!name.trim() || !email.trim() || !password) {
      Alert.alert('Missing fields', 'Please enter your name, email, and password.');
      return;
    }
    setLoading(true);
    try {
      const { data } = await authApi.register(name.trim(), email.trim(), phone.trim(), password);
      loginWithData(data.user, data.token);
      onSignup();
    } catch (err: any) {
      Alert.alert('Sign up failed', err?.response?.data?.error || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  const InputField = ({
    label, value, onChange, placeholder, icon, keyboardType, secure, showToggle, onToggle
  }: any) => (
    <View style={styles.inputGroup}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.inputWrapper}>
        <Ionicons name={icon} size={20} color={Colors.textTertiary} />
        <TextInput
          style={styles.input}
          placeholder={placeholder}
          placeholderTextColor={Colors.textTertiary}
          value={value}
          onChangeText={onChange}
          keyboardType={keyboardType || 'default'}
          secureTextEntry={secure}
        />
        {showToggle && (
          <TouchableOpacity onPress={onToggle}>
            <Ionicons
              name={!secure ? 'eye-outline' : 'eye-off-outline'}
              size={20}
              color={Colors.textTertiary}
            />
          </TouchableOpacity>
        )}
      </View>
    </View>
  );

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <StatusBar style="light" />
      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
        <LinearGradient
          colors={['#1565C0', '#42A5F5']}
          style={styles.header}
        >
          <Text style={styles.headerTitle}>Create Account ✨</Text>
          <Text style={styles.headerSubtitle}>Join MS Dairy today!</Text>
        </LinearGradient>

        <View style={styles.formCard}>
          <View style={styles.form}>
            <InputField
              label="Full Name"
              value={name}
              onChange={setName}
              placeholder="Enter your full name"
              icon="person-outline"
            />
            <InputField
              label="Phone Number"
              value={phone}
              onChange={setPhone}
              placeholder="+91 98765 43210"
              icon="call-outline"
              keyboardType="phone-pad"
            />
            <InputField
              label="Email Address"
              value={email}
              onChange={setEmail}
              placeholder="your@email.com"
              icon="mail-outline"
              keyboardType="email-address"
            />
            <InputField
              label="Password"
              value={password}
              onChange={setPassword}
              placeholder="Create a strong password"
              icon="lock-closed-outline"
              secure={!showPassword}
              showToggle
              onToggle={() => setShowPassword(!showPassword)}
            />

            <View style={styles.termsRow}>
              <View style={styles.checkbox}>
                <Ionicons name="checkmark" size={14} color={Colors.white} />
              </View>
              <Text style={styles.termsText}>
                I agree to the{' '}
                <Text style={styles.termsLink}>Terms of Service</Text>
                {' '}and{' '}
                <Text style={styles.termsLink}>Privacy Policy</Text>
              </Text>
            </View>

            <Button
              title="Create Account"
              onPress={handleSignup}
              loading={loading}
              variant="secondary"
              gradient
              size="lg"
              style={styles.signupBtn}
            />

            <View style={styles.loginRow}>
              <Text style={styles.loginText}>Already have an account? </Text>
              <TouchableOpacity onPress={onLogin}>
                <Text style={styles.loginLink}>Sign In</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    paddingTop: 80,
    paddingBottom: 50,
    paddingHorizontal: Spacing['2xl'],
  },
  headerTitle: {
    fontSize: FontSize['3xl'],
    fontWeight: FontWeight.extraBold,
    color: Colors.white,
    marginBottom: Spacing.xs,
  },
  headerSubtitle: {
    fontSize: FontSize.base,
    color: 'rgba(255,255,255,0.8)',
  },
  formCard: {
    backgroundColor: Colors.white,
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    marginTop: -24,
    paddingTop: Spacing['2xl'],
    paddingBottom: 50,
    ...Shadows.large,
  },
  form: {
    paddingHorizontal: Spacing['2xl'],
  },
  inputGroup: {
    marginBottom: Spacing.base,
  },
  label: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.semiBold,
    color: Colors.textSecondary,
    marginBottom: Spacing.sm,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.background,
    borderRadius: BorderRadius.lg,
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.md,
    gap: Spacing.md,
    borderWidth: 1.5,
    borderColor: Colors.borderLight,
  },
  input: {
    flex: 1,
    fontSize: FontSize.base,
    color: Colors.textPrimary,
    padding: 0,
  },
  termsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    marginBottom: Spacing.xl,
    marginTop: Spacing.sm,
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 4,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  termsText: {
    flex: 1,
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    lineHeight: 20,
  },
  termsLink: {
    color: Colors.primary,
    fontWeight: FontWeight.semiBold,
  },
  signupBtn: {
    width: '100%',
    marginBottom: Spacing.xl,
  },
  loginRow: {
    flexDirection: 'row',
    justifyContent: 'center',
  },
  loginText: {
    fontSize: FontSize.base,
    color: Colors.textSecondary,
  },
  loginLink: {
    fontSize: FontSize.base,
    color: Colors.secondary,
    fontWeight: FontWeight.bold,
  },
});
