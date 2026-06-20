import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useAuthStore } from '../store/authStore';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { Colors, FontSize, FontWeight, Shadows } from '../constants';
import { Badge } from '../components/common/Badge';
import { useCartStore } from '../store/cartStore';

// Screens
import { SplashScreen } from '../screens/SplashScreen';
import { OnboardingScreen } from '../screens/onboarding/OnboardingScreen';
import { LoginScreen } from '../screens/auth/LoginScreen';
import { SignupScreen } from '../screens/auth/SignupScreen';
import { HomeScreen } from '../screens/home/HomeScreen';
import { ProductListScreen } from '../screens/dairy/ProductListScreen';
import { ProductDetailScreen } from '../screens/dairy/ProductDetailScreen';
import { CartScreen } from '../screens/cart/CartScreen';
import { CheckoutScreen } from '../screens/cart/CheckoutScreen';
import { OrderSuccessScreen } from '../screens/cart/OrderSuccessScreen';
import { OrdersScreen } from '../screens/orders/OrdersScreen';
import { ProfileScreen } from '../screens/profile/ProfileScreen';
import { PetShopScreen } from '../screens/pet/PetShopScreen';
import { PetAdoptionScreen } from '../screens/adoption/PetAdoptionScreen';
import { GroomingScreen } from '../screens/grooming/GroomingScreen';
import { GroomingBookingScreen } from '../screens/grooming/GroomingBookingScreen';
import { VetListScreen } from '../screens/vet/VetListScreen';
import { VetBookingScreen } from '../screens/vet/VetBookingScreen';
import { SearchScreen } from '../screens/home/SearchScreen';
import { VetDetailScreen } from '../screens/vet/VetDetailScreen';
import { PetDetailScreen } from '../screens/adoption/PetDetailScreen';
import { EditProfileScreen } from '../screens/profile/EditProfileScreen';
import { AddressesScreen } from '../screens/profile/AddressesScreen';
import { NotificationsScreen } from '../screens/profile/NotificationsScreen';

const Stack = createStackNavigator();
const Tab = createBottomTabNavigator();

const screenOptions = {
  headerShown: false,
  cardStyle: { backgroundColor: Colors.background },
  gestureEnabled: true,
};

function HomeTab({ navigation }: any) {
  return <HomeScreen navigation={navigation} />;
}

function CartTab({ navigation }: any) {
  return <CartScreen navigation={navigation} />;
}

function OrdersTab({ navigation }: any) {
  return <OrdersScreen navigation={navigation} />;
}

function ProfileTab({ navigation, onLogout }: any) {
  return <ProfileScreen navigation={navigation} onLogout={onLogout} />;
}

function MainTabs({ onLogout }: { onLogout: () => void }) {
  const { getTotalItems } = useCartStore();
  const cartCount = getTotalItems();

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: styles.tabBar,
        tabBarActiveTintColor: Colors.primary,
        tabBarInactiveTintColor: Colors.textTertiary,
        tabBarLabelStyle: styles.tabLabel,
        tabBarItemStyle: styles.tabItem,
      }}
    >
      <Tab.Screen
        name="HomeTab"
        options={{
          tabBarLabel: 'Home',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons name={focused ? 'home' : 'home-outline'} size={22} color={color} />
          ),
        }}
      >
        {(props) => <HomeScreen {...props} />}
      </Tab.Screen>

      <Tab.Screen
        name="CartTab"
        options={{
          tabBarLabel: 'Cart',
          tabBarIcon: ({ color, focused }) => (
            <View style={{ position: 'relative' }}>
              <Ionicons name={focused ? 'bag' : 'bag-outline'} size={22} color={color} />
              <Badge count={cartCount} />
            </View>
          ),
        }}
      >
        {(props) => <CartScreen {...props} />}
      </Tab.Screen>

      <Tab.Screen
        name="OrdersTab"
        options={{
          tabBarLabel: 'Orders',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons name={focused ? 'receipt' : 'receipt-outline'} size={22} color={color} />
          ),
        }}
      >
        {(props) => <OrdersScreen {...props} />}
      </Tab.Screen>

      <Tab.Screen
        name="ProfileTab"
        options={{
          tabBarLabel: 'Profile',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons name={focused ? 'person' : 'person-outline'} size={22} color={color} />
          ),
        }}
      >
        {(props) => <ProfileScreen {...props} onLogout={onLogout} />}
      </Tab.Screen>
    </Tab.Navigator>
  );
}

export function AppNavigator() {
  const [appState, setAppState] = useState<'splash' | 'onboarding' | 'auth' | 'login' | 'signup' | 'main'>('splash');
  const { restoreSession, isAuthenticated } = useAuthStore();

  const handleSplashFinish = async () => {
    await restoreSession();
    const { isAuthenticated: loggedIn } = useAuthStore.getState();
    if (loggedIn) {
      setAppState('main');
    } else {
      setAppState('onboarding');
    }
  };

  if (appState === 'splash') {
    return (
      <SplashScreen onFinish={handleSplashFinish} />
    );
  }

  if (appState === 'onboarding') {
    return (
      <OnboardingScreen onComplete={() => setAppState('login')} />
    );
  }

  if (appState === 'login') {
    return (
      <LoginScreen
        onLogin={() => setAppState('main')}
        onSignup={() => setAppState('signup')}
      />
    );
  }

  if (appState === 'signup') {
    return (
      <SignupScreen
        onSignup={() => setAppState('main')}
        onLogin={() => setAppState('login')}
      />
    );
  }

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={screenOptions}>
        <Stack.Screen name="Main">
          {() => <MainTabs onLogout={() => setAppState('login')} />}
        </Stack.Screen>

        {/* Shared Screens */}
        <Stack.Screen name="ProductList" component={ProductListScreen} />
        <Stack.Screen name="ProductDetail" component={ProductDetailScreen} />
        <Stack.Screen name="Cart" component={CartScreen} />
        <Stack.Screen name="Checkout" component={CheckoutScreen} />
        <Stack.Screen name="OrderSuccess" component={OrderSuccessScreen} />
        <Stack.Screen name="Orders" component={OrdersScreen} />
        <Stack.Screen name="Profile">
          {(props) => <ProfileScreen {...props} onLogout={() => setAppState('login')} />}
        </Stack.Screen>
        <Stack.Screen name="Search" component={SearchScreen} />

        {/* Pet Screens */}
        <Stack.Screen name="PetShop" component={PetShopScreen} />
        <Stack.Screen name="PetAdoption" component={PetAdoptionScreen} />

        {/* Grooming */}
        <Stack.Screen name="Grooming" component={GroomingScreen} />
        <Stack.Screen name="GroomingBooking" component={GroomingBookingScreen} />

        {/* Vet */}
        <Stack.Screen name="VetList" component={VetListScreen} />
        <Stack.Screen name="VetBooking" component={VetBookingScreen} />

        {/* Placeholders / Upgraded Screens */}
        <Stack.Screen name="EditProfile" component={EditProfileScreen} />
        <Stack.Screen name="Addresses" component={AddressesScreen} />
        <Stack.Screen name="Notifications" component={NotificationsScreen} />
        <Stack.Screen name="VetDetail" component={VetDetailScreen} />
        <Stack.Screen name="PetDetail" component={PetDetailScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 70,
    paddingBottom: 10,
    paddingTop: 8,
    backgroundColor: Colors.white,
    borderTopWidth: 1,
    borderTopColor: Colors.borderLight,
    ...Shadows.large,
  },
  tabLabel: {
    fontSize: FontSize.xs,
    fontWeight: FontWeight.semiBold,
  },
  tabItem: {
    gap: 2,
  },
});
