import React from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, Image, Alert, Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useTheme } from '../hooks/useTheme';
import { Spacing, BorderRadius } from '../constants/Colors';
import { useOutfitStore } from '../stores/outfitStore';
import { useWardrobeStore, WardrobeItem } from '../stores/wardrobeStore';

const { width } = Dimensions.get('window');

export default function OutfitPreviewScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const outfits = useOutfitStore((s) => s.outfits);
  const toggleFavorite = useOutfitStore((s) => s.toggleFavorite);
  const markWorn = useOutfitStore((s) => s.markWorn);
  const removeOutfit = useOutfitStore((s) => s.removeOutfit);
  const getItemById = useWardrobeStore((s) => s.getItemById);

  const outfit = outfits.find((o) => o.id === id);

  if (!outfit) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
        <Text style={[styles.notFound, { color: colors.textMuted }]}>Outfit not found</Text>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={[styles.backLink, { color: colors.accent }]}>Go back</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  const items = outfit.itemIds.map((iid) => getItemById(iid)).filter(Boolean) as WardrobeItem[];

  const handleWornToday = () => {
    const today = new Date().toISOString().split('T')[0];
    markWorn(outfit.id, today);
    Alert.alert('Logged! 📅', 'Outfit marked as worn today.');
  };

  const handleDelete = () => {
    Alert.alert('Delete Outfit', 'Remove this outfit?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: async () => { await removeOutfit(outfit.id); router.back(); } },
    ]);
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.headerBar}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <Ionicons name="chevron-back" size={24} color={colors.text} />
          </TouchableOpacity>
          <View style={{ flexDirection: 'row', gap: 16 }}>
            <TouchableOpacity onPress={() => toggleFavorite(outfit.id)}>
              <Ionicons name={outfit.isFavorite ? 'heart' : 'heart-outline'} size={24} color={colors.accent} />
            </TouchableOpacity>
            <TouchableOpacity onPress={handleDelete}>
              <Ionicons name="trash-outline" size={22} color={colors.error} />
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.content}>
          <Text style={[styles.styleName, { color: colors.text }]}>{outfit.styleName}</Text>
          <Text style={[styles.desc, { color: colors.textSecondary }]}>{outfit.description}</Text>

          {/* Collage */}
          <View style={styles.collage}>
            {items.map((item) => (
              <TouchableOpacity
                key={item.id}
                style={[styles.collageCard, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}
                onPress={() => router.push({ pathname: '/item-detail', params: { id: item.id } })}
              >
                <Image source={{ uri: item.fileUri }} style={styles.collageImg} />
                <Text style={[styles.collageName, { color: colors.text }]} numberOfLines={1}>{item.type}</Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Occasions */}
          <View style={styles.tagRow}>
            {outfit.occasions.map((o, i) => (
              <View key={i} style={[styles.tag, { backgroundColor: colors.accentMuted }]}>
                <Text style={[styles.tagText, { color: colors.accentDark }]}>{o}</Text>
              </View>
            ))}
          </View>

          {/* Actions */}
          <TouchableOpacity style={[styles.wornBtn, { backgroundColor: colors.accent }]} onPress={handleWornToday} activeOpacity={0.8}>
            <Ionicons name="checkmark-circle" size={20} color="#fff" />
            <Text style={styles.wornBtnText}>Wore This Today</Text>
          </TouchableOpacity>

          {outfit.wornDate && (
            <Text style={[styles.wornNote, { color: colors.textMuted }]}>
              Last worn: {outfit.wornDate}
            </Text>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  notFound: { fontSize: 16, fontFamily: 'Inter_400Regular', textAlign: 'center', marginTop: 100 },
  backLink: { fontSize: 15, fontFamily: 'Inter_500Medium', textAlign: 'center', marginTop: 12 },
  headerBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: Spacing.base, paddingVertical: 8 },
  backBtn: { width: 40, height: 40, justifyContent: 'center' },
  content: { padding: Spacing.base },
  styleName: { fontSize: 28, fontFamily: 'PlayfairDisplay_700Bold', marginBottom: 8 },
  desc: { fontSize: 15, fontFamily: 'Inter_400Regular', lineHeight: 22, marginBottom: Spacing.lg },
  collage: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: Spacing.lg },
  collageCard: { width: (width - Spacing.base * 2 - 10) / 2, borderRadius: BorderRadius.lg, borderWidth: 1, overflow: 'hidden' },
  collageImg: { width: '100%', height: 160, resizeMode: 'cover' },
  collageName: { fontSize: 13, fontFamily: 'Inter_500Medium', textTransform: 'capitalize', padding: 8, textAlign: 'center' },
  tagRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: Spacing.xl },
  tag: { paddingHorizontal: 12, paddingVertical: 5, borderRadius: BorderRadius.full },
  tagText: { fontSize: 13, fontFamily: 'Inter_500Medium', textTransform: 'capitalize' },
  wornBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 16, borderRadius: BorderRadius.lg, gap: 8 },
  wornBtnText: { fontSize: 16, fontFamily: 'Inter_600SemiBold', color: '#fff' },
  wornNote: { fontSize: 13, fontFamily: 'Inter_400Regular', textAlign: 'center', marginTop: 12 },
});
