import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import {
    Animated,
    Dimensions,
    StatusBar,
    StyleSheet,
    Text, TouchableOpacity,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const { width, height } = Dimensions.get('window');

const DARK    = '#0A0F1E';
const CARD    = '#111827';
const ACCENT  = '#6C63FF';
const ACCENT2 = '#FF6B6B';
const ACCENT4 = '#4ECDC4';
const ACCENT3 = '#FFD93D';
const TEXT1   = '#F0F4FF';
const TEXT2   = '#8892A4';
const TEXT3   = '#5A6478';
const BORDER  = 'rgba(255,255,255,0.07)';

const SLIDES = [
  {
    key:       'track',
    emoji:     '💸',
    title:     'Smart money,\nsmarter you.',
    subtitle:  'Track every naira automatically. Know exactly where your money goes every single day.',
    color:     ACCENT,
    bg:        'rgba(108,99,255,0.15)',
    dots:      ['rgba(108,99,255,0.8)', 'rgba(108,99,255,0.4)', 'rgba(108,99,255,0.15)'],
  },
  {
    key:       'insights',
    emoji:     '📊',
    title:     'Understand your\nspending patterns.',
    subtitle:  'Beautiful charts and monthly analytics show you exactly where to cut back and save more.',
    color:     ACCENT4,
    bg:        'rgba(78,205,196,0.15)',
    dots:      ['rgba(78,205,196,0.15)', 'rgba(78,205,196,0.8)', 'rgba(78,205,196,0.4)'],
  },
  {
    key:       'goals',
    emoji:     '🎯',
    title:     'Hit your financial\ngoals faster.',
    subtitle:  'Set budgets, get alerts before you overspend, and build better money habits automatically.',
    color:     ACCENT3,
    bg:        'rgba(255,217,61,0.15)',
    dots:      ['rgba(255,217,61,0.15)', 'rgba(255,217,61,0.4)', 'rgba(255,217,61,0.8)'],
  },
];

export default function OnboardingScreen() {
  const router                = useRouter();
  const [current, setCurrent] = useState(0);
  const fadeAnim              = useRef(new Animated.Value(1)).current;
  const scaleAnim             = useRef(new Animated.Value(1)).current;
  const slideAnim             = useRef(new Animated.Value(0)).current;

  const slide = SLIDES[current];

  useEffect(() => {
    // Animate in when slide changes
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 400, useNativeDriver: true }),
      Animated.spring(scaleAnim, { toValue: 1, friction: 6, useNativeDriver: true }),
      Animated.timing(slideAnim, { toValue: 0, duration: 350, useNativeDriver: true }),
    ]).start();
  }, [current]);

  const animateOut = (callback: () => void) => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 0, duration: 200, useNativeDriver: true }),
      Animated.timing(scaleAnim, { toValue: 0.92, duration: 200, useNativeDriver: true }),
      Animated.timing(slideAnim, { toValue: -30, duration: 200, useNativeDriver: true }),
    ]).start(callback);
  };

  const handleNext = () => {
    if (current < SLIDES.length - 1) {
      animateOut(() => {
        slideAnim.setValue(40);
        setCurrent((c) => c + 1);
      });
    } else {
      handleGetStarted();
    }
  };

  const handleSkip = () => {
    handleGetStarted();
  };

  const handleGetStarted = async () => {
    try {
      await AsyncStorage.setItem('onboarded', 'true');
    } catch (_) {}
    router.replace('/login');
  };

  const isLast = current === SLIDES.length - 1;

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="light-content" backgroundColor={DARK} />

      {/* Skip Button */}
      {!isLast && (
        <TouchableOpacity style={styles.skipBtn} onPress={handleSkip} activeOpacity={0.7}>
          <Text style={styles.skipText}>Skip</Text>
        </TouchableOpacity>
      )}

      {/* Art Section */}
      <View style={styles.artWrap}>
        {/* Glow rings */}
        <View style={[styles.ring, styles.ring3, { borderColor: `${slide.color}18` }]} />
        <View style={[styles.ring, styles.ring2, { borderColor: `${slide.color}30` }]} />
        <View style={[styles.ring, styles.ring1, { borderColor: `${slide.color}55` }]} />

        {/* Center orb */}
        <Animated.View style={[
          styles.orb,
          { backgroundColor: slide.bg },
          {
            opacity:   fadeAnim,
            transform: [{ scale: scaleAnim }],
          }
        ]}>
          <Text style={styles.emoji}>{slide.emoji}</Text>
        </Animated.View>

        {/* Floating mini cards */}
        <Animated.View style={[
          styles.floatCard, styles.floatCard1,
          { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }
        ]}>
          <Text style={styles.floatCardText}>₦482,350</Text>
          <Text style={styles.floatCardSub}>Balance</Text>
        </Animated.View>

        <Animated.View style={[
          styles.floatCard, styles.floatCard2,
          { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }
        ]}>
          <Text style={{ fontSize: 14 }}>📊</Text>
          <Text style={styles.floatCardSub}>Insights</Text>
        </Animated.View>

        <Animated.View style={[
          styles.floatCard, styles.floatCard3,
          { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }
        ]}>
          <Text style={{ color: '#22C55E', fontSize: 12, fontWeight: '700' }}>-12%</Text>
          <Text style={styles.floatCardSub}>Spending</Text>
        </Animated.View>
      </View>

      {/* Text Content */}
      <Animated.View style={[
        styles.textWrap,
        { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }
      ]}>
        <Text style={styles.title}>{slide.title}</Text>
        <Text style={styles.subtitle}>{slide.subtitle}</Text>
      </Animated.View>

      {/* Dots */}
      <View style={styles.dotsRow}>
        {SLIDES.map((_, i) => (
          <TouchableOpacity
            key={i}
            onPress={() => {
              if (i !== current) {
                animateOut(() => {
                  slideAnim.setValue(i > current ? 40 : -40);
                  setCurrent(i);
                });
              }
            }}
          >
            <View style={[
              styles.dot,
              i === current
                ? { width: 24, backgroundColor: slide.color }
                : { width: 6, backgroundColor: TEXT3 }
            ]} />
          </TouchableOpacity>
        ))}
      </View>

      {/* Bottom Buttons */}
      <View style={styles.btnWrap}>
        <TouchableOpacity
          style={[styles.nextBtn, { backgroundColor: slide.color }]}
          onPress={handleNext}
          activeOpacity={0.85}
        >
          <Text style={styles.nextBtnText}>
            {isLast ? 'Get Started 🚀' : 'Next →'}
          </Text>
        </TouchableOpacity>

        {!isLast && (
          <View style={styles.dotsIndicator}>
            <Text style={styles.dotsIndicatorText}>
              {current + 1} of {SLIDES.length}
            </Text>
          </View>
        )}

        {isLast && (
          <TouchableOpacity
            style={styles.loginLink}
            onPress={async () => {
  await AsyncStorage.setItem('onboarded', 'true');
  router.replace('/login');
}}
          >
            <Text style={styles.loginLinkText}>
              Already have an account?{' '}
              <Text style={{ color: slide.color, fontWeight: '700' }}>Sign In</Text>
            </Text>
          </TouchableOpacity>
        )}
      </View>

    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe:              { flex: 1, backgroundColor: DARK, paddingHorizontal: 24 },

  skipBtn:           { alignSelf: 'flex-end', paddingVertical: 8, paddingHorizontal: 4, marginTop: 8 },
  skipText:          { fontSize: 13, color: TEXT2 },

  artWrap:           { flex: 1, alignItems: 'center', justifyContent: 'center', position: 'relative' },

  ring:              { position: 'absolute', borderRadius: 999, borderWidth: 1 },
  ring1:             { width: 180, height: 180 },
  ring2:             { width: 240, height: 240 },
  ring3:             { width: 300, height: 300 },

  orb:               { width: 130, height: 130, borderRadius: 65, alignItems: 'center', justifyContent: 'center' },
  emoji:             { fontSize: 56 },

  floatCard:         { position: 'absolute', backgroundColor: CARD, borderRadius: 14, padding: 10, borderWidth: 1, borderColor: BORDER, alignItems: 'center', minWidth: 70 },
  floatCard1:        { top: '15%', right: '5%' },
  floatCard2:        { bottom: '20%', left: '2%' },
  floatCard3:        { bottom: '30%', right: '2%' },
  floatCardText:     { fontSize: 12, fontWeight: '700', color: TEXT1 },
  floatCardSub:      { fontSize: 9, color: TEXT2, marginTop: 2 },

  textWrap:          { paddingBottom: 10 },
  title:             { fontSize: 30, fontWeight: '700', color: TEXT1, lineHeight: 38, marginBottom: 12 },
  subtitle:          { fontSize: 15, color: TEXT2, lineHeight: 24 },

  dotsRow:           { flexDirection: 'row', alignItems: 'center', gap: 6, marginVertical: 20 },
  dot:               { height: 6, borderRadius: 3 },

  btnWrap:           { paddingBottom: 20, gap: 12 },
  nextBtn:           { borderRadius: 16, paddingVertical: 16, alignItems: 'center' },
  nextBtnText:       { color: '#fff', fontSize: 16, fontWeight: '700' },

  dotsIndicator:     { alignItems: 'center' },
  dotsIndicatorText: { fontSize: 12, color: TEXT3 },

  loginLink:         { alignItems: 'center' },
  loginLinkText:     { fontSize: 13, color: TEXT2 },
});