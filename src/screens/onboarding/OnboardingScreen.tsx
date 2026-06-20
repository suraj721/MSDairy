import React, { useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Dimensions,
  TouchableOpacity,
  Animated,
  Image,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import { Colors, FontSize, FontWeight, Spacing, BorderRadius } from '../../constants';
import { Button } from '../../components/common/Button';

const { width, height } = Dimensions.get('window');

interface Slide {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  image: string;
  emoji: string;
  gradient: [string, string];
  accentColor: string;
}

const slides: Slide[] = [
  {
    id: '1',
    title: 'Fresh Dairy',
    subtitle: 'Delivered Daily',
    description: 'Farm-fresh milk, paneer, ghee, and more delivered to your doorstep every morning. Pure. Natural. Nutritious.',
    image: 'https://images.unsplash.com/photo-1550583724-b2692b85b150?w=600',
    emoji: '🥛',
    gradient: ['#1A7F4B', '#2ECC71'],
    accentColor: '#E8F5E9',
  },
  {
    id: '2',
    title: 'Pet Shop',
    subtitle: 'Everything for Pets',
    description: 'Premium food, toys, accessories, and health products for your dogs, cats, and birds. All in one place!',
    image: 'https://images.unsplash.com/photo-1587300003388-59208cc962cb?w=600',
    emoji: '🐾',
    gradient: ['#1565C0', '#42A5F5'],
    accentColor: '#E3F2FD',
  },
  {
    id: '3',
    title: 'Grooming &',
    subtitle: 'Vet Services',
    description: 'Professional pet grooming and veterinary consultations. Book appointments easily and keep your pets happy and healthy.',
    image: 'https://images.unsplash.com/photo-1516734212186-a967f81ad0d7?w=600',
    emoji: '✂️',
    gradient: ['#6A1B9A', '#AB47BC'],
    accentColor: '#F3E5F5',
  },
];

interface Props {
  onComplete: () => void;
}

export const OnboardingScreen: React.FC<Props> = ({ onComplete }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const flatListRef = useRef<FlatList>(null);
  const scrollX = useRef(new Animated.Value(0)).current;

  const goNext = () => {
    if (currentIndex < slides.length - 1) {
      flatListRef.current?.scrollToIndex({ index: currentIndex + 1 });
      setCurrentIndex(prev => prev + 1);
    } else {
      onComplete();
    }
  };

  const renderSlide = ({ item, index }: { item: Slide; index: number }) => (
    <View style={styles.slide}>
      <LinearGradient
        colors={item.gradient}
        style={styles.imageSection}
      >
        <View style={styles.imageWrapper}>
          <Image source={{ uri: item.image }} style={styles.image} />
          <LinearGradient
            colors={['transparent', 'rgba(0,0,0,0.3)']}
            style={styles.imageOverlay}
          />
        </View>
        <View style={styles.emojiContainer}>
          <Text style={styles.emoji}>{item.emoji}</Text>
        </View>
      </LinearGradient>

      <View style={styles.contentSection}>
        <Text style={styles.title}>{item.title}</Text>
        <Text style={[styles.subtitle, { color: item.gradient[0] }]}>{item.subtitle}</Text>
        <Text style={styles.description}>{item.description}</Text>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <StatusBar style="light" />

      <Animated.FlatList
        ref={flatListRef}
        data={slides}
        renderItem={renderSlide}
        keyExtractor={item => item.id}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { x: scrollX } } }],
          { useNativeDriver: false }
        )}
        onMomentumScrollEnd={e => {
          const idx = Math.round(e.nativeEvent.contentOffset.x / width);
          setCurrentIndex(idx);
        }}
      />

      <View style={styles.footer}>
        {/* Dots */}
        <View style={styles.dots}>
          {slides.map((_, index) => {
            const inputRange = [
              (index - 1) * width,
              index * width,
              (index + 1) * width,
            ];
            const dotWidth = scrollX.interpolate({
              inputRange,
              outputRange: [8, 24, 8],
              extrapolate: 'clamp',
            });
            const opacity = scrollX.interpolate({
              inputRange,
              outputRange: [0.3, 1, 0.3],
              extrapolate: 'clamp',
            });
            return (
              <Animated.View
                key={index}
                style={[
                  styles.dot,
                  {
                    width: dotWidth,
                    opacity,
                    backgroundColor: slides[currentIndex].gradient[0],
                  },
                ]}
              />
            );
          })}
        </View>

        <View style={styles.buttons}>
          <Button
            title={currentIndex === slides.length - 1 ? 'Get Started' : 'Next'}
            onPress={goNext}
            gradient
            size="lg"
            style={styles.nextBtn}
          />
          {currentIndex < slides.length - 1 && (
            <TouchableOpacity onPress={onComplete} style={styles.skipBtn}>
              <Text style={styles.skipText}>Skip</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.white,
  },
  slide: {
    width,
    flex: 1,
  },
  imageSection: {
    height: height * 0.52,
    position: 'relative',
  },
  imageWrapper: {
    ...StyleSheet.absoluteFill,
  },
  image: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  imageOverlay: {
    ...StyleSheet.absoluteFill,
  },
  emojiContainer: {
    position: 'absolute',
    bottom: -30,
    alignSelf: 'center',
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: Colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 8,
  },
  emoji: {
    fontSize: 32,
  },
  contentSection: {
    flex: 1,
    paddingHorizontal: Spacing['2xl'],
    paddingTop: 50,
    alignItems: 'center',
  },
  title: {
    fontSize: FontSize['3xl'],
    fontWeight: FontWeight.extraBold,
    color: Colors.textPrimary,
    textAlign: 'center',
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: FontSize['3xl'],
    fontWeight: FontWeight.extraBold,
    textAlign: 'center',
    marginBottom: Spacing.base,
  },
  description: {
    fontSize: FontSize.base,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 24,
  },
  footer: {
    paddingHorizontal: Spacing['2xl'],
    paddingBottom: 50,
    paddingTop: Spacing.lg,
    backgroundColor: Colors.white,
    gap: Spacing.lg,
  },
  dots: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: Spacing.sm,
  },
  dot: {
    height: 8,
    borderRadius: 4,
  },
  buttons: {
    gap: Spacing.md,
  },
  nextBtn: {
    width: '100%',
  },
  skipBtn: {
    alignItems: 'center',
    paddingVertical: Spacing.sm,
  },
  skipText: {
    fontSize: FontSize.base,
    color: Colors.textTertiary,
    fontWeight: FontWeight.medium,
  },
});
