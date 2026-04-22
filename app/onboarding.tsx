import React, { useState } from 'react';
import {
  View, Text, StyleSheet, Dimensions, TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useTheme } from '../hooks/useTheme';
import { Spacing, BorderRadius } from '../constants/Colors';
import { useAppStore } from '../stores/appStore';

const { width } = Dimensions.get('window');

const slides = [
  {
    icon: 'sparkles' as const,
    title: 'Welcome to\nOutfitAI',
    description: 'Your AI-powered personal stylist. Build perfect outfits from your own wardrobe.',
    accent: true,
  },
  {
    icon: 'camera' as const,
    title: 'Scan Your\nClothing',
    description: 'Take a photo of any clothing item and our AI will identify its type, colors, pattern, and style.',
  },
  {
    icon: 'shirt' as const,
    title: 'Build Your\nWardrobe',
    description: 'All your clothes in one place. Organized by category, searchable, always with you.',
  },
  {
    icon: 'color-wand' as const,
    title: 'Get AI\nOutfit Ideas',
    description: 'Select any item and get complete outfit combinations with style labels and occasion tags.',
  },
  {
    icon: 'shield-checkmark' as const,
    title: 'Your Privacy\nMatters',
    description: 'All photos stay on your device. Images are only sent to Google Gemini for analysis, never stored externally.',
  },
];

export default function OnboardingScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const setHasOnboarded = useAppStore((s) => s.setHasOnboarded);
  const [page, setPage] = useState(0);

  const slide = slides[page];
  const isLast = page === slides.length - 1;

  const handleNext = () => {
    if (isLast) {
      setHasOnboarded(true);
      router.replace('/(tabs)');
    } else {
      setPage(page + 1);
    }
  };

  const handleSkip = () => {
    setHasOnboarded(true);
    router.replace('/(tabs)');
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.skipRow}>
        {!isLast && (
          <TouchableOpacity onPress={handleSkip}>
            <Text style={[styles.skipText, { color: colors.textMuted }]}>Skip</Text>
          </TouchableOpacity>
        )}
      </View>

      <View style={styles.content}>
        <View style={[styles.iconCircle, { backgroundColor: slide.accent ? colors.accent : colors.accentMuted }]}>
          <Ionicons name={slide.icon} size={48} color={slide.accent ? '#fff' : colors.accent} />
        </View>

        <Text style={[styles.title, { color: colors.text }]}>{slide.title}</Text>
        <Text style={[styles.desc, { color: colors.textSecondary }]}>{slide.description}</Text>
      </View>

      {/* Dots */}
      <View style={styles.dots}>
        {slides.map((_, i) => (
          <View
            key={i}
            style={[
              styles.dot,
              {
                backgroundColor: i === page ? colors.accent : colors.border,
                width: i === page ? 24 : 8,
              },
            ]}
          />
        ))}
      </View>

      <TouchableOpacity
        style={[styles.nextBtn, { backgroundColor: colors.accent }]}
        onPress={handleNext}
        activeOpacity={0.8}
      >
        <Text style={styles.nextText}>{isLast ? 'Get Started' : 'Next'}</Text>
        <Ionicons name={isLast ? 'sparkles' : 'arrow-forward'} size={20} color="#fff" />
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: Spacing.base },
  skipRow: { alignItems: 'flex-end', marginBottom: Spacing.lg },
  skipText: { fontSize: 15, fontFamily: 'Inter_500Medium' },
  content: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: Spacing.lg },
  iconCircle: { width: 100, height: 100, borderRadius: 50, justifyContent: 'center', alignItems: 'center', marginBottom: Spacing.xxl },
  title: { fontSize: 36, fontFamily: 'PlayfairDisplay_700Bold', textAlign: 'center', letterSpacing: -0.5, lineHeight: 44, marginBottom: Spacing.base },
  desc: { fontSize: 16, fontFamily: 'Inter_400Regular', textAlign: 'center', lineHeight: 24, paddingHorizontal: Spacing.lg },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 6, marginBottom: Spacing.xxl },
  dot: { height: 8, borderRadius: 4 },
  nextBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 18, borderRadius: BorderRadius.lg, gap: 8, marginBottom: Spacing.lg },
  nextText: { fontSize: 17, fontFamily: 'Inter_600SemiBold', color: '#fff' },
});
