import React, { useCallback, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Image,
  Dimensions,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useTheme } from '../../hooks/useTheme';
import { Spacing, BorderRadius } from '../../constants/Colors';
import { useWardrobeStore, WardrobeItem } from '../../stores/wardrobeStore';

const { width } = Dimensions.get('window');
const CARD_GAP = 12;
const CARD_WIDTH = (width - Spacing.base * 2 - CARD_GAP) / 2;

const CATEGORIES = ['All', 'Tops', 'Bottoms', 'Shoes', 'Outerwear', 'Dresses', 'Accessories'];

export default function WardrobeScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const items = useWardrobeStore((s) => s.items);
  const selectedCategory = useWardrobeStore((s) => s.selectedCategory);
  const setSelectedCategory = useWardrobeStore((s) => s.setSelectedCategory);
  const getItemsByCategory = useWardrobeStore((s) => s.getItemsByCategory);
  const removeItem = useWardrobeStore((s) => s.removeItem);

  const filteredItems = getItemsByCategory(selectedCategory);

  const handleDelete = useCallback((item: WardrobeItem) => {
    Alert.alert(
      'Remove Item',
      `Remove this ${item.type} from your wardrobe?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: () => removeItem(item.id),
        },
      ]
    );
  }, [removeItem]);

  const handleItemPress = useCallback((item: WardrobeItem) => {
    router.push({ pathname: '/item-detail', params: { id: item.id } });
  }, [router]);

  const renderItem = useCallback(({ item }: { item: WardrobeItem }) => (
    <TouchableOpacity
      style={[styles.card, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}
      onPress={() => handleItemPress(item)}
      onLongPress={() => handleDelete(item)}
      activeOpacity={0.8}
    >
      <Image source={{ uri: item.fileUri }} style={styles.cardImage} />
      <View style={styles.cardInfo}>
        <Text style={[styles.cardType, { color: colors.text }]} numberOfLines={1}>
          {item.type}
        </Text>
        <View style={styles.cardTags}>
          {item.colors.slice(0, 2).map((c, i) => (
            <View key={i} style={[styles.miniTag, { backgroundColor: colors.accentMuted }]}>
              <Text style={[styles.miniTagText, { color: colors.accentDark }]}>{c}</Text>
            </View>
          ))}
        </View>
      </View>
    </TouchableOpacity>
  ), [colors, handleItemPress, handleDelete]);

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={[styles.headerTitle, { color: colors.text }]}>Wardrobe</Text>
        <Text style={[styles.headerCount, { color: colors.textMuted }]}>
          {items.length} {items.length === 1 ? 'item' : 'items'}
        </Text>
      </View>

      {/* Category Filter */}
      <FlatList
        horizontal
        data={CATEGORIES}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.categoryList}
        renderItem={({ item: cat }) => (
          <TouchableOpacity
            style={[
              styles.categoryChip,
              {
                backgroundColor: selectedCategory === cat ? colors.accent : colors.surface,
                borderColor: selectedCategory === cat ? colors.accent : colors.border,
              },
            ]}
            onPress={() => setSelectedCategory(cat)}
            activeOpacity={0.7}
          >
            <Text
              style={[
                styles.categoryText,
                {
                  color: selectedCategory === cat ? '#fff' : colors.textSecondary,
                },
              ]}
            >
              {cat}
            </Text>
          </TouchableOpacity>
        )}
        keyExtractor={(item) => item}
      />

      {/* Grid */}
      {filteredItems.length === 0 ? (
        <View style={styles.emptyState}>
          <Ionicons name="shirt-outline" size={56} color={colors.textMuted} />
          <Text style={[styles.emptyTitle, { color: colors.text }]}>
            {selectedCategory === 'All' ? 'Your wardrobe is empty' : `No ${selectedCategory.toLowerCase()} yet`}
          </Text>
          <Text style={[styles.emptySubtitle, { color: colors.textMuted }]}>
            Scan your first clothing item to get started
          </Text>
        </View>
      ) : (
        <FlatList
          data={filteredItems}
          renderItem={renderItem}
          keyExtractor={(item) => item.id}
          numColumns={2}
          columnWrapperStyle={styles.row}
          contentContainerStyle={styles.gridContent}
          showsVerticalScrollIndicator={false}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: Spacing.base,
    paddingTop: Spacing.sm,
    marginBottom: Spacing.md,
  },
  headerTitle: {
    fontSize: 34,
    fontFamily: 'PlayfairDisplay_700Bold',
    letterSpacing: -0.5,
  },
  headerCount: {
    fontSize: 14,
    fontFamily: 'Inter_400Regular',
    marginTop: 2,
  },
  categoryList: {
    paddingHorizontal: Spacing.base,
    gap: 8,
    marginBottom: Spacing.base,
  },
  categoryChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: BorderRadius.full,
    borderWidth: 1,
  },
  categoryText: {
    fontSize: 14,
    fontFamily: 'Inter_500Medium',
  },
  row: {
    gap: CARD_GAP,
    paddingHorizontal: Spacing.base,
  },
  gridContent: {
    paddingBottom: 40,
    gap: CARD_GAP,
  },
  card: {
    width: CARD_WIDTH,
    borderRadius: BorderRadius.lg,
    overflow: 'hidden',
    borderWidth: 1,
  },
  cardImage: {
    width: '100%',
    height: CARD_WIDTH * 1.2,
    resizeMode: 'cover',
  },
  cardInfo: {
    padding: Spacing.sm,
  },
  cardType: {
    fontSize: 14,
    fontFamily: 'Inter_600SemiBold',
    textTransform: 'capitalize',
    marginBottom: 4,
  },
  cardTags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 4,
  },
  miniTag: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: BorderRadius.full,
  },
  miniTagText: {
    fontSize: 11,
    fontFamily: 'Inter_500Medium',
    textTransform: 'capitalize',
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: Spacing.xxl,
  },
  emptyTitle: {
    fontSize: 20,
    fontFamily: 'PlayfairDisplay_700Bold',
    marginTop: Spacing.base,
    textAlign: 'center',
  },
  emptySubtitle: {
    fontSize: 14,
    fontFamily: 'Inter_400Regular',
    marginTop: Spacing.xs,
    textAlign: 'center',
  },
});
