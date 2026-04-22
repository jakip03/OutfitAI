import React, { useState, useCallback, useEffect } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, Image, FlatList,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../hooks/useTheme';
import { Spacing, BorderRadius } from '../../constants/Colors';
import { useOutfitStore, Outfit } from '../../stores/outfitStore';
import { useWardrobeStore, WardrobeItem } from '../../stores/wardrobeStore';

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function getMonthDays(year: number, month: number) {
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const days: (number | null)[] = [];
  for (let i = 0; i < firstDay; i++) days.push(null);
  for (let i = 1; i <= daysInMonth; i++) days.push(i);
  return days;
}

function formatDate(y: number, m: number, d: number) {
  return `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
}

export default function HistoryScreen() {
  const { colors } = useTheme();
  const outfits = useOutfitStore((s) => s.outfits);
  const favorites = useOutfitStore((s) => s.favorites);
  const toggleFavorite = useOutfitStore((s) => s.toggleFavorite);
  const loadFavorites = useOutfitStore((s) => s.loadFavorites);
  const getItemById = useWardrobeStore((s) => s.getItemById);

  const [tab, setTab] = useState<'calendar' | 'favorites'>('favorites');
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth());
  const [selectedDate, setSelectedDate] = useState<string | null>(null);

  useEffect(() => { loadFavorites(); }, []);

  const days = getMonthDays(year, month);
  const monthName = new Date(year, month).toLocaleString('default', { month: 'long' });
  const wornDates = new Set(outfits.filter((o) => o.wornDate).map((o) => o.wornDate));

  const prevMonth = () => {
    if (month === 0) { setMonth(11); setYear(year - 1); }
    else setMonth(month - 1);
  };
  const nextMonth = () => {
    if (month === 11) { setMonth(0); setYear(year + 1); }
    else setMonth(month + 1);
  };

  const selectedOutfits = selectedDate ? outfits.filter((o) => o.wornDate === selectedDate) : [];

  const renderOutfitCard = (outfit: Outfit) => {
    const oi = outfit.itemIds.map((id) => getItemById(id)).filter(Boolean) as WardrobeItem[];
    return (
      <View key={outfit.id} style={[styles.card, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}>
        <View style={styles.cardHead}>
          <Text style={[styles.cardTitle, { color: colors.text }]}>{outfit.styleName}</Text>
          <TouchableOpacity onPress={() => toggleFavorite(outfit.id)}>
            <Ionicons name={outfit.isFavorite ? 'heart' : 'heart-outline'} size={22} color={colors.accent} />
          </TouchableOpacity>
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 8 }}>
          {oi.map((it) => <Image key={it.id} source={{ uri: it.fileUri }} style={styles.colImg} />)}
        </ScrollView>
        <Text style={[styles.desc, { color: colors.textSecondary }]}>{outfit.description}</Text>
        <View style={styles.tagRow}>
          {outfit.occasions.map((o, i) => <View key={i} style={[styles.tag, { backgroundColor: colors.accentMuted }]}><Text style={[styles.tagT, { color: colors.accentDark }]}>{o}</Text></View>)}
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <Text style={[styles.title, { color: colors.text }]}>History</Text>

        {/* Tab Switcher */}
        <View style={[styles.tabRow, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <TouchableOpacity style={[styles.tabBtn, tab === 'favorites' && { backgroundColor: colors.accent }]} onPress={() => setTab('favorites')}>
            <Text style={[styles.tabText, { color: tab === 'favorites' ? '#fff' : colors.textSecondary }]}>Favorites</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.tabBtn, tab === 'calendar' && { backgroundColor: colors.accent }]} onPress={() => setTab('calendar')}>
            <Text style={[styles.tabText, { color: tab === 'calendar' ? '#fff' : colors.textSecondary }]}>Calendar</Text>
          </TouchableOpacity>
        </View>

        {tab === 'calendar' ? (
          <>
            {/* Month Nav */}
            <View style={styles.monthNav}>
              <TouchableOpacity onPress={prevMonth}><Ionicons name="chevron-back" size={24} color={colors.text} /></TouchableOpacity>
              <Text style={[styles.monthLabel, { color: colors.text }]}>{monthName} {year}</Text>
              <TouchableOpacity onPress={nextMonth}><Ionicons name="chevron-forward" size={24} color={colors.text} /></TouchableOpacity>
            </View>
            {/* Day Headers */}
            <View style={styles.dayRow}>
              {DAYS.map((d) => <Text key={d} style={[styles.dayHeader, { color: colors.textMuted }]}>{d}</Text>)}
            </View>
            {/* Calendar Grid */}
            <View style={styles.calGrid}>
              {days.map((d, i) => {
                if (d === null) return <View key={`e${i}`} style={styles.calCell} />;
                const dateStr = formatDate(year, month, d);
                const hasOutfit = wornDates.has(dateStr);
                const isSelected = selectedDate === dateStr;
                const isToday = dateStr === formatDate(now.getFullYear(), now.getMonth(), now.getDate());
                return (
                  <TouchableOpacity key={i} style={[styles.calCell, isSelected && { backgroundColor: colors.accent }, isToday && !isSelected && { backgroundColor: colors.accentMuted }]} onPress={() => setSelectedDate(isSelected ? null : dateStr)}>
                    <Text style={[styles.calDay, { color: isSelected ? '#fff' : colors.text }]}>{d}</Text>
                    {hasOutfit && <View style={[styles.dot, { backgroundColor: isSelected ? '#fff' : colors.accent }]} />}
                  </TouchableOpacity>
                );
              })}
            </View>
            {selectedDate && selectedOutfits.length > 0 && (
              <View style={{ marginTop: 16 }}>
                <Text style={[styles.section, { color: colors.text }]}>Worn on {selectedDate}</Text>
                {selectedOutfits.map(renderOutfitCard)}
              </View>
            )}
            {selectedDate && selectedOutfits.length === 0 && (
              <Text style={[styles.emptyNote, { color: colors.textMuted }]}>No outfits logged for this date</Text>
            )}
          </>
        ) : (
          <>
            {favorites.length === 0 ? (
              <View style={styles.empty}>
                <Ionicons name="heart-outline" size={56} color={colors.textMuted} />
                <Text style={[styles.emptyT, { color: colors.text }]}>No favorites yet</Text>
                <Text style={[styles.emptyS, { color: colors.textMuted }]}>Save outfits from the Builder to see them here</Text>
              </View>
            ) : (
              favorites.map(renderOutfitCard)
            )}
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { padding: Spacing.base, paddingBottom: 40 },
  title: { fontSize: 34, fontFamily: 'PlayfairDisplay_700Bold', letterSpacing: -0.5, marginTop: Spacing.sm, marginBottom: Spacing.lg },
  tabRow: { flexDirection: 'row', borderRadius: BorderRadius.lg, borderWidth: 1, overflow: 'hidden', marginBottom: Spacing.lg },
  tabBtn: { flex: 1, paddingVertical: 10, alignItems: 'center' },
  tabText: { fontSize: 14, fontFamily: 'Inter_600SemiBold' },
  monthNav: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.md },
  monthLabel: { fontSize: 18, fontFamily: 'PlayfairDisplay_700Bold' },
  dayRow: { flexDirection: 'row', marginBottom: 4 },
  dayHeader: { flex: 1, textAlign: 'center', fontSize: 12, fontFamily: 'Inter_600SemiBold' },
  calGrid: { flexDirection: 'row', flexWrap: 'wrap' },
  calCell: { width: '14.28%', aspectRatio: 1, justifyContent: 'center', alignItems: 'center', borderRadius: BorderRadius.sm },
  calDay: { fontSize: 14, fontFamily: 'Inter_500Medium' },
  dot: { width: 5, height: 5, borderRadius: 3, marginTop: 2 },
  section: { fontSize: 16, fontFamily: 'PlayfairDisplay_700Bold', marginBottom: 12 },
  card: { borderRadius: BorderRadius.xl, borderWidth: 1, padding: Spacing.base, marginBottom: Spacing.base },
  cardHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  cardTitle: { fontSize: 18, fontFamily: 'PlayfairDisplay_700Bold' },
  colImg: { width: 80, height: 100, borderRadius: BorderRadius.md, marginRight: 8, resizeMode: 'cover' },
  desc: { fontSize: 14, fontFamily: 'Inter_400Regular', lineHeight: 20, marginBottom: 8 },
  tagRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  tag: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: BorderRadius.full },
  tagT: { fontSize: 12, fontFamily: 'Inter_500Medium', textTransform: 'capitalize' },
  empty: { paddingVertical: 80, alignItems: 'center' },
  emptyT: { fontSize: 20, fontFamily: 'PlayfairDisplay_700Bold', marginTop: 16 },
  emptyS: { fontSize: 14, fontFamily: 'Inter_400Regular', marginTop: 4, textAlign: 'center' },
  emptyNote: { fontSize: 14, fontFamily: 'Inter_400Regular', textAlign: 'center', marginTop: 20 },
});
