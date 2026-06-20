import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  TouchableOpacity,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors, FontSize, FontWeight, Spacing, BorderRadius } from '../../constants';
import { Button } from '../../components/common/Button';

interface Props {
  navigation: any;
  route: any;
}

export const OrderSuccessScreen: React.FC<Props> = ({ navigation, route }) => {
  const { orderId } = route.params;
  const insets = useSafeAreaInsets();
  const scale = useRef(new Animated.Value(0)).current;
  const opacity = useRef(new Animated.Value(0)).current;
  const slideUp = useRef(new Animated.Value(60)).current;

  useEffect(() => {
    Animated.sequence([
      Animated.spring(scale, { toValue: 1, tension: 50, friction: 6, useNativeDriver: true }),
      Animated.parallel([
        Animated.timing(opacity, { toValue: 1, duration: 400, useNativeDriver: true }),
        Animated.timing(slideUp, { toValue: 0, duration: 400, useNativeDriver: true }),
      ]),
    ]).start();
  }, []);

  return (
    <LinearGradient colors={['#F0FFF4', '#FFFFFF']} style={styles.container}>
      <View style={[styles.content, { paddingTop: insets.top + 40 }]}>
        {/* Animated Checkmark */}
        <Animated.View style={[styles.checkCircle, { transform: [{ scale }] }]}>
          <LinearGradient colors={['#1A7F4B', '#2ECC71']} style={styles.checkGradient}>
            <Ionicons name="checkmark" size={56} color={Colors.white} />
          </LinearGradient>
          {/* Sparkles */}
          {['✨', '🎉', '⭐', '🌟'].map((e, i) => {
            const topValues = [-28, 0, 98, 112];
            const leftValues = [98, -28, 112, -21];
            return (
              <Text
                key={i}
                style={[styles.sparkle, { top: topValues[i], left: leftValues[i] }]}
              >
                {e}
              </Text>
            );
          })}
        </Animated.View>

        <Animated.View style={{ opacity, transform: [{ translateY: slideUp }] }}>
          <Text style={styles.successTitle}>Order Placed! 🎊</Text>
          <Text style={styles.successSubtitle}>Your order has been confirmed</Text>

          {/* Order Details Card */}
          <View style={styles.orderCard}>
            <View style={styles.orderRow}>
              <Text style={styles.orderLabel}>Order ID</Text>
              <Text style={styles.orderValue}>{orderId}</Text>
            </View>
            <View style={styles.orderDivider} />
            <View style={styles.orderRow}>
              <Text style={styles.orderLabel}>Delivery Time</Text>
              <Text style={[styles.orderValue, { color: Colors.primary }]}>30-45 minutes</Text>
            </View>
            <View style={styles.orderDivider} />
            <View style={styles.orderRow}>
              <Text style={styles.orderLabel}>Status</Text>
              <View style={styles.statusBadge}>
                <View style={styles.statusDot} />
                <Text style={styles.statusText}>Confirmed</Text>
              </View>
            </View>
          </View>

          {/* Delivery Steps */}
          <View style={styles.stepsCard}>
            <Text style={styles.stepsTitle}>What happens next?</Text>
            {[
              { icon: '✅', text: 'Order confirmed', done: true },
              { icon: '👨‍🍳', text: 'Being prepared', done: false },
              { icon: '🚚', text: 'Out for delivery', done: false },
              { icon: '🏠', text: 'Delivered to you', done: false },
            ].map((step, i) => (
              <View key={i} style={styles.step}>
                <Text style={styles.stepIcon}>{step.icon}</Text>
                <Text style={[styles.stepText, step.done && styles.stepTextDone]}>
                  {step.text}
                </Text>
                {step.done && <Ionicons name="checkmark-circle" size={16} color={Colors.success} />}
              </View>
            ))}
          </View>

          <View style={styles.buttons}>
            <Button
              title="Track Order"
              onPress={() => navigation.navigate('Orders')}
              gradient
              size="lg"
              style={styles.trackBtn}
            />
            <Button
              title="Continue Shopping"
              onPress={() => navigation.navigate('HomeTab')}
              variant="outline"
              size="lg"
              style={styles.continueBtn}
            />
          </View>
        </Animated.View>
      </View>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: Spacing['2xl'],
  },
  checkCircle: {
    width: 140,
    height: 140,
    borderRadius: 70,
    marginBottom: Spacing['2xl'],
    position: 'relative',
  },
  checkGradient: {
    width: '100%',
    height: '100%',
    borderRadius: 70,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sparkle: {
    position: 'absolute',
    fontSize: 22,
  },
  successTitle: {
    fontSize: FontSize['3xl'],
    fontWeight: FontWeight.extraBold,
    color: Colors.textPrimary,
    textAlign: 'center',
    marginBottom: Spacing.sm,
  },
  successSubtitle: {
    fontSize: FontSize.base,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginBottom: Spacing.xl,
  },
  orderCard: {
    backgroundColor: Colors.white,
    borderRadius: BorderRadius.xl,
    padding: Spacing.base,
    width: '100%',
    marginBottom: Spacing.base,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
  },
  orderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.sm,
  },
  orderLabel: { fontSize: FontSize.sm, color: Colors.textSecondary },
  orderValue: { fontSize: FontSize.base, fontWeight: FontWeight.bold, color: Colors.textPrimary },
  orderDivider: { height: 1, backgroundColor: Colors.borderLight },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#E8F5E9',
    paddingHorizontal: Spacing.md,
    paddingVertical: 4,
    borderRadius: BorderRadius.full,
  },
  statusDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: Colors.success },
  statusText: { fontSize: FontSize.sm, color: Colors.success, fontWeight: FontWeight.semiBold },
  stepsCard: {
    backgroundColor: Colors.white,
    borderRadius: BorderRadius.xl,
    padding: Spacing.base,
    width: '100%',
    marginBottom: Spacing.xl,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  stepsTitle: {
    fontSize: FontSize.base,
    fontWeight: FontWeight.bold,
    color: Colors.textPrimary,
    marginBottom: Spacing.md,
  },
  step: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    paddingVertical: Spacing.sm,
  },
  stepIcon: { fontSize: 18 },
  stepText: { flex: 1, fontSize: FontSize.sm, color: Colors.textTertiary },
  stepTextDone: { color: Colors.textPrimary, fontWeight: FontWeight.medium },
  buttons: { width: '100%', gap: Spacing.md },
  trackBtn: { width: '100%' },
  continueBtn: { width: '100%' },
});
