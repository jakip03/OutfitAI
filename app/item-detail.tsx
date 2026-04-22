import React from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, Image, Alert, Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useTheme } from '../hooks/useTheme';
import { Spacing, BorderRadius } from '../constants/Colors';
import { useWardrobeStore } from '../stores/wardrobeStore';

const { width } = Dimensions.get('window');

export default function ItemDetailScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const getItemById = useWardrobeStore((s) => s.getItemById);
  const removeItem = useWardrobeStore((s) => s.removeItem);
  const item = getItemById(id || '');

  if (!item) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
        <Text style={[styles.notFound, { color: colors.textMuted }]}>Item not found</Text>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={[styles.backLink, { color: colors.accent }]}>Go back</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  const handleDelete = () => {
    Alert.alert('Remove Item', `Remove this ${item.type}?`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Remove', style: 'destructive', onPress: async () => { await removeItem(item.id); router.back(); } },
    ]);
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header Bar */}
        <View style={styles.headerBar}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <Ionicons name="chevron-back" size={24} color={colors.text} />
          </TouchableOpacity>
          <TouchableOpacity onPress={handleDelete}>
            <Ionicons name="trash-outline" size={22} color={colors.error} />
          </TouchableOpacity>
        </View>

        {/* Image */}
        <Image source={{ uri: item.fileUri }} style={styles.image} />

        {/* Info */}
        <View style={styles.info}>
          <Text style={[styles.type, { color: colors.text }]}>{item.type}</Text>
          <Text style={[styles.desc, { color: colors.textSecondary }]}>{item.description}</Text>

          <View style={styles.row}>
            <Text style={[styles.label, { color: colors.textMuted }]}>CATEGORY</Text>
            <Text style={[styles.value, { color: colors.text }]}>{item.category}</Text>
          </View>

          <View style={styles.row}>
            <Text style={[styles.label, { color: colors.textMuted }]}>COLORS</Text>
            <View style={styles.tagRow}>
              {item.colors.map((c, i) => <View key={i} style={[styles.tag, { backgroundColor: colors.accentMuted }]}><Text style={[styles.tagT, { color: colors.accentDark }]}>{c}</Text></View>)}
            </View>
          </View>

          <View style={styles.row}>
            <Text style={[styles.label, { color: colors.textMuted }]}>PATTERN</Text>
            <Text style={[styles.value, { color: colors.text }]}>{item.pattern}</Text>
          </View>

          <View style={styles.row}>
            <Text style={[styles.label, { color: colors.textMuted }]}>SEASON</Text>
            <View style={styles.tagRow}>
              {item.season.map((s, i) => <View key={i} style={[styles.tag, { backgroundColor: colors.secondaryLight + '66' }]}><Text style={[styles.tagT, { color: colors.secondary }]}>{s}</Text></View>)}
            </View>
          </View>

          <View style={styles.row}>
            <Text style={[styles.label, { color: colors.textMuted }]}>STYLE</Text>
            <View style={styles.tagRow}>
              {item.styleTags.map((t, i) => <View key={i} style={[styles.tag, { backgroundColor: colors.borderLight }]}><Text style={[styles.tagT, { color: colors.textSecondary }]}>{t}</Text></View>)}
            </View>
          </View>

          <Text style={[styles.dateText, { color: colors.textMuted }]}>
            Added {new Date(item.createdAt).toLocaleDateString()}
          </Text>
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
  image: { width: width, height: width * 1.1, resizeMode: 'cover' },
  info: { padding: Spacing.base, paddingTop: Spacing.lg },
  type: { fontSize: 28, fontFamily: 'PlayfairDisplay_700Bold', textTransform: 'capitalize', marginBottom: 4 },
  desc: { fontSize: 15, fontFamily: 'Inter_400Regular', lineHeight: 22, marginBottom: Spacing.lg },
  row: { paddingVertical: 12, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: '#E5E0D8' },
  label: { fontSize: 11, fontFamily: 'Inter_600SemiBold', letterSpacing: 1, marginBottom: 6 },
  value: { fontSize: 15, fontFamily: 'Inter_500Medium', textTransform: 'capitalize' },
  tagRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  tag: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: BorderRadius.full },
  tagT: { fontSize: 13, fontFamily: 'Inter_500Medium', textTransform: 'capitalize' },
  dateText: { fontSize: 12, fontFamily: 'Inter_400Regular', marginTop: Spacing.lg, textAlign: 'center' },
});
