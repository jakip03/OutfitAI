import React, { useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  Image, ActivityIndicator, Alert, FlatList,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../hooks/useTheme';
import { Spacing, BorderRadius } from '../../constants/Colors';
import { useWardrobeStore, WardrobeItem } from '../../stores/wardrobeStore';
import { useOutfitStore, Outfit } from '../../stores/outfitStore';
import { generateOutfitSuggestions, OutfitSuggestion } from '../../services/gemini';
import { generateId } from '../../services/imageUtils';

export default function BuilderScreen() {
  const { colors } = useTheme();
  const items = useWardrobeStore((s) => s.items);
  const getItemById = useWardrobeStore((s) => s.getItemById);
  const addOutfit = useOutfitStore((s) => s.addOutfit);
  const [selectedItem, setSelectedItem] = useState<WardrobeItem | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [suggestions, setSuggestions] = useState<OutfitSuggestion[]>([]);

  const handleGenerate = useCallback(async (item?: WardrobeItem) => {
    if (items.length < 2) {
      Alert.alert('Need More Items', 'Add at least 2 items to generate outfits.');
      return;
    }
    setIsGenerating(true);
    setSuggestions([]);
    try {
      const wd = items.map((i) => ({ id: i.id, type: i.type, colors: i.colors, pattern: i.pattern, season: i.season, style_tags: i.styleTags, category: i.category }));
      const sd = item ? { id: item.id, type: item.type, colors: item.colors, pattern: item.pattern, season: item.season, style_tags: item.styleTags } : undefined;
      const results = await generateOutfitSuggestions(wd, sd);
      setSuggestions(results);
    } catch (e: any) {
      Alert.alert('Failed', e.message || 'Please try again.');
    } finally {
      setIsGenerating(false);
    }
  }, [items]);

  const handleSave = useCallback(async (s: OutfitSuggestion) => {
    const o: Outfit = { id: generateId(), styleName: s.style_name, description: s.description, occasions: s.occasions, isFavorite: false, wornDate: null, createdAt: new Date().toISOString(), itemIds: s.items };
    await addOutfit(o);
    Alert.alert('Saved! 💾', `"${s.style_name}" saved.`);
  }, [addOutfit]);

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={[styles.title, { color: colors.text }]}>Outfit Builder</Text>
          <Text style={[styles.subtitle, { color: colors.textMuted }]}>AI-powered outfit combinations</Text>
        </View>
        <TouchableOpacity style={[styles.btn, { backgroundColor: colors.accent }]} onPress={() => { setSelectedItem(null); handleGenerate(); }} disabled={isGenerating} activeOpacity={0.8}>
          <Ionicons name="sparkles" size={20} color="#fff" />
          <Text style={styles.btnText}>Surprise Me ✨</Text>
        </TouchableOpacity>
        {items.length > 0 && (
          <>
            <Text style={[styles.section, { color: colors.text }]}>Or build around a piece</Text>
            <FlatList horizontal data={items} showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10, paddingBottom: 12 }}
              renderItem={({ item }) => (
                <TouchableOpacity style={[styles.selItem, { backgroundColor: colors.card, borderColor: selectedItem?.id === item.id ? colors.accent : colors.cardBorder, borderWidth: selectedItem?.id === item.id ? 2 : 1 }]} onPress={() => { setSelectedItem(selectedItem?.id === item.id ? null : item); setSuggestions([]); }} activeOpacity={0.8}>
                  <Image source={{ uri: item.fileUri }} style={styles.selImg} />
                  <Text style={[styles.selLabel, { color: colors.text }]} numberOfLines={1}>{item.type}</Text>
                </TouchableOpacity>
              )}
              keyExtractor={(i) => i.id}
            />
            {selectedItem && (
              <TouchableOpacity style={[styles.btn, { backgroundColor: colors.accent, marginTop: 8, marginBottom: 16 }]} onPress={() => handleGenerate(selectedItem)} disabled={isGenerating} activeOpacity={0.8}>
                <Text style={styles.btnText}>Generate with {selectedItem.type}</Text>
              </TouchableOpacity>
            )}
          </>
        )}
        {isGenerating && (
          <View style={styles.loading}>
            <ActivityIndicator size="large" color={colors.accent} />
            <Text style={[styles.loadText, { color: colors.textMuted }]}>Creating outfits...</Text>
          </View>
        )}
        {suggestions.map((s, i) => {
          const oi = s.items.map((id) => getItemById(id)).filter(Boolean) as WardrobeItem[];
          return (
            <View key={i} style={[styles.card, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}>
              <View style={styles.cardHead}>
                <Text style={[styles.cardTitle, { color: colors.text }]}>{s.style_name}</Text>
                <TouchableOpacity onPress={() => handleSave(s)}><Ionicons name="bookmark-outline" size={22} color={colors.accent} /></TouchableOpacity>
              </View>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 12 }}>
                {oi.map((it) => <Image key={it.id} source={{ uri: it.fileUri }} style={styles.colImg} />)}
                {oi.length === 0 && <View style={[styles.noPh, { backgroundColor: colors.borderLight }]}><Text style={{ color: colors.textMuted, fontFamily: 'Inter_400Regular', fontSize: 13 }}>Items not in wardrobe</Text></View>}
              </ScrollView>
              <Text style={[styles.desc, { color: colors.textSecondary }]}>{s.description}</Text>
              <View style={styles.tagRow}>
                {s.occasions.map((o, j) => <View key={j} style={[styles.tag, { backgroundColor: colors.accentMuted }]}><Text style={[styles.tagT, { color: colors.accentDark }]}>{o}</Text></View>)}
              </View>
            </View>
          );
        })}
        {items.length === 0 && (
          <View style={styles.empty}>
            <Ionicons name="sparkles-outline" size={56} color={colors.textMuted} />
            <Text style={[styles.emptyT, { color: colors.text }]}>Add items to get started</Text>
            <Text style={[styles.emptyS, { color: colors.textMuted }]}>Scan at least 2 items to build outfits</Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { padding: Spacing.base, paddingBottom: 40 },
  header: { marginBottom: Spacing.xl, marginTop: Spacing.sm },
  title: { fontSize: 34, fontFamily: 'PlayfairDisplay_700Bold', letterSpacing: -0.5 },
  subtitle: { fontSize: 15, fontFamily: 'Inter_400Regular', marginTop: 4 },
  btn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 16, borderRadius: BorderRadius.lg, gap: 8, marginBottom: Spacing.xl },
  btnText: { fontSize: 16, fontFamily: 'Inter_600SemiBold', color: '#fff', textTransform: 'capitalize' },
  section: { fontSize: 18, fontFamily: 'PlayfairDisplay_700Bold', marginBottom: Spacing.md },
  selItem: { borderRadius: BorderRadius.md, overflow: 'hidden', width: 80 },
  selImg: { width: 80, height: 80, resizeMode: 'cover' },
  selLabel: { fontSize: 11, fontFamily: 'Inter_500Medium', textTransform: 'capitalize', padding: 4, textAlign: 'center' },
  loading: { paddingVertical: 48, alignItems: 'center' },
  loadText: { fontSize: 14, fontFamily: 'Inter_400Regular', marginTop: 12 },
  card: { borderRadius: BorderRadius.xl, borderWidth: 1, padding: Spacing.base, marginBottom: Spacing.base },
  cardHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  cardTitle: { fontSize: 18, fontFamily: 'PlayfairDisplay_700Bold' },
  colImg: { width: 100, height: 130, borderRadius: BorderRadius.md, marginRight: 8, resizeMode: 'cover' },
  noPh: { width: 200, height: 130, borderRadius: BorderRadius.md, justifyContent: 'center', alignItems: 'center' },
  desc: { fontSize: 14, fontFamily: 'Inter_400Regular', lineHeight: 20, marginBottom: 12 },
  tagRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  tag: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: BorderRadius.full },
  tagT: { fontSize: 12, fontFamily: 'Inter_500Medium', textTransform: 'capitalize' },
  empty: { paddingVertical: 96, alignItems: 'center' },
  emptyT: { fontSize: 20, fontFamily: 'PlayfairDisplay_700Bold', marginTop: 16, textAlign: 'center' },
  emptyS: { fontSize: 14, fontFamily: 'Inter_400Regular', marginTop: 4, textAlign: 'center' },
});
