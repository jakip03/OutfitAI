import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../hooks/useTheme';
import { Spacing, BorderRadius } from '../../constants/Colors';
import { useWardrobeStore } from '../../stores/wardrobeStore';
import { useOutfitStore } from '../../stores/outfitStore';
import { generateStyleProfile, StyleProfile } from '../../services/gemini';
import { getItemStats } from '../../services/database';

export default function ProfileScreen() {
  const { colors } = useTheme();
  const items = useWardrobeStore((s) => s.items);
  const outfits = useOutfitStore((s) => s.outfits);
  const [profile, setProfile] = useState<StyleProfile | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [stats, setStats] = useState<{ totalItems: number; totalOutfits: number; favoriteOutfits: number } | null>(null);

  useEffect(() => {
    getItemStats().then((s) => setStats(s)).catch(console.error);
  }, [items, outfits]);

  const handleGenerateProfile = async () => {
    if (items.length < 3) {
      Alert.alert('Need More Items', 'Add at least 3 items for a style profile.');
      return;
    }
    setIsLoading(true);
    try {
      const wd = items.map((i) => ({ type: i.type, colors: i.colors, pattern: i.pattern, season: i.season, style_tags: i.styleTags, category: i.category }));
      const result = await generateStyleProfile(wd);
      setProfile(result);
    } catch (e: any) {
      Alert.alert('Failed', e.message || 'Try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <Text style={[styles.title, { color: colors.text }]}>Profile</Text>

        {/* Stats Grid */}
        <View style={styles.statsGrid}>
          {[
            { label: 'Items', value: stats?.totalItems ?? 0, icon: 'shirt-outline' as const },
            { label: 'Outfits', value: stats?.totalOutfits ?? 0, icon: 'sparkles-outline' as const },
            { label: 'Favorites', value: stats?.favoriteOutfits ?? 0, icon: 'heart-outline' as const },
          ].map((s, i) => (
            <View key={i} style={[styles.statCard, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}>
              <Ionicons name={s.icon} size={24} color={colors.accent} />
              <Text style={[styles.statValue, { color: colors.text }]}>{s.value}</Text>
              <Text style={[styles.statLabel, { color: colors.textMuted }]}>{s.label}</Text>
            </View>
          ))}
        </View>

        {/* Style Profile */}
        <View style={[styles.profileSection, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}>
          <View style={styles.profileHeader}>
            <Ionicons name="diamond-outline" size={22} color={colors.accent} />
            <Text style={[styles.profileTitle, { color: colors.text }]}>Style Profile</Text>
          </View>

          {profile ? (
            <>
              <Text style={[styles.styleName, { color: colors.accent }]}>{profile.dominant_style}</Text>
              <Text style={[styles.styleDesc, { color: colors.textSecondary }]}>{profile.style_description}</Text>

              <Text style={[styles.subLabel, { color: colors.textMuted }]}>YOUR COLORS</Text>
              <View style={styles.tagRow}>
                {profile.color_palette.map((c, i) => <View key={i} style={[styles.tag, { backgroundColor: colors.accentMuted }]}><Text style={[styles.tagText, { color: colors.accentDark }]}>{c}</Text></View>)}
              </View>

              <Text style={[styles.subLabel, { color: colors.textMuted }]}>STRENGTHS</Text>
              {profile.strengths.map((s, i) => (
                <View key={i} style={styles.bulletRow}>
                  <Ionicons name="checkmark-circle" size={16} color={colors.secondary} />
                  <Text style={[styles.bulletText, { color: colors.textSecondary }]}>{s}</Text>
                </View>
              ))}

              <Text style={[styles.subLabel, { color: colors.textMuted }]}>GAPS</Text>
              {profile.gaps.map((g, i) => (
                <View key={i} style={styles.bulletRow}>
                  <Ionicons name="alert-circle-outline" size={16} color={colors.warning} />
                  <Text style={[styles.bulletText, { color: colors.textSecondary }]}>{g}</Text>
                </View>
              ))}

              <Text style={[styles.subLabel, { color: colors.textMuted }]}>SHOPPING SUGGESTIONS</Text>
              {profile.shopping_suggestions.map((s, i) => (
                <View key={i} style={styles.bulletRow}>
                  <Ionicons name="bag-outline" size={16} color={colors.accent} />
                  <Text style={[styles.bulletText, { color: colors.textSecondary }]}>{s}</Text>
                </View>
              ))}

              <TouchableOpacity style={[styles.refreshBtn, { borderColor: colors.border }]} onPress={handleGenerateProfile} disabled={isLoading}>
                <Ionicons name="refresh" size={16} color={colors.textMuted} />
                <Text style={[styles.refreshText, { color: colors.textMuted }]}>Refresh Profile</Text>
              </TouchableOpacity>
            </>
          ) : (
            <TouchableOpacity style={[styles.genBtn, { backgroundColor: colors.accent }]} onPress={handleGenerateProfile} disabled={isLoading} activeOpacity={0.8}>
              {isLoading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <>
                  <Ionicons name="sparkles" size={18} color="#fff" />
                  <Text style={styles.genBtnText}>Generate Style Profile</Text>
                </>
              )}
            </TouchableOpacity>
          )}
        </View>

        {/* Settings */}
        <View style={[styles.settingsSection, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}>
          <Text style={[styles.settingsTitle, { color: colors.text }]}>Settings</Text>
          {[
            { icon: 'key-outline' as const, label: 'API Key', desc: 'Configure your Gemini API key' },
            { icon: 'information-circle-outline' as const, label: 'About OutfitAI', desc: 'Version 1.0.0' },
            { icon: 'shield-outline' as const, label: 'Privacy', desc: 'Photos stay on your device' },
          ].map((s, i) => (
            <TouchableOpacity key={i} style={[styles.settingsRow, i < 2 && { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.borderLight }]}>
              <Ionicons name={s.icon} size={20} color={colors.icon} />
              <View style={styles.settingsInfo}>
                <Text style={[styles.settingsLabel, { color: colors.text }]}>{s.label}</Text>
                <Text style={[styles.settingsDesc, { color: colors.textMuted }]}>{s.desc}</Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { padding: Spacing.base, paddingBottom: 40 },
  title: { fontSize: 34, fontFamily: 'PlayfairDisplay_700Bold', letterSpacing: -0.5, marginTop: Spacing.sm, marginBottom: Spacing.lg },
  statsGrid: { flexDirection: 'row', gap: 10, marginBottom: Spacing.lg },
  statCard: { flex: 1, borderRadius: BorderRadius.lg, borderWidth: 1, padding: Spacing.md, alignItems: 'center' },
  statValue: { fontSize: 28, fontFamily: 'Inter_700Bold', marginTop: 6 },
  statLabel: { fontSize: 12, fontFamily: 'Inter_500Medium', marginTop: 2 },
  profileSection: { borderRadius: BorderRadius.xl, borderWidth: 1, padding: Spacing.base, marginBottom: Spacing.lg },
  profileHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: Spacing.md },
  profileTitle: { fontSize: 18, fontFamily: 'PlayfairDisplay_700Bold' },
  styleName: { fontSize: 22, fontFamily: 'PlayfairDisplay_700Bold', marginBottom: 8 },
  styleDesc: { fontSize: 14, fontFamily: 'Inter_400Regular', lineHeight: 20, marginBottom: Spacing.base },
  subLabel: { fontSize: 11, fontFamily: 'Inter_600SemiBold', letterSpacing: 1, marginTop: Spacing.md, marginBottom: 8 },
  tagRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  tag: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: BorderRadius.full },
  tagText: { fontSize: 13, fontFamily: 'Inter_500Medium', textTransform: 'capitalize' },
  bulletRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 8, marginBottom: 6 },
  bulletText: { fontSize: 14, fontFamily: 'Inter_400Regular', lineHeight: 20, flex: 1 },
  genBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 14, borderRadius: BorderRadius.lg, gap: 8, marginTop: 8 },
  genBtnText: { fontSize: 15, fontFamily: 'Inter_600SemiBold', color: '#fff' },
  refreshBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 10, borderRadius: BorderRadius.lg, borderWidth: 1, gap: 6, marginTop: Spacing.base },
  refreshText: { fontSize: 13, fontFamily: 'Inter_500Medium' },
  settingsSection: { borderRadius: BorderRadius.xl, borderWidth: 1, padding: Spacing.base },
  settingsTitle: { fontSize: 18, fontFamily: 'PlayfairDisplay_700Bold', marginBottom: Spacing.md },
  settingsRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, gap: 12 },
  settingsInfo: { flex: 1 },
  settingsLabel: { fontSize: 15, fontFamily: 'Inter_500Medium' },
  settingsDesc: { fontSize: 12, fontFamily: 'Inter_400Regular', marginTop: 1 },
});
