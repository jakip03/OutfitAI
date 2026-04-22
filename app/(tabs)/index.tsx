import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  ScrollView,
  ActivityIndicator,
  Alert,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../hooks/useTheme';
import { Colors, Spacing, BorderRadius } from '../../constants/Colors';
import { analyzeClothingItem, categorizeItem } from '../../services/gemini';
import { convertToBase64, saveImageToWardrobe, generateId } from '../../services/imageUtils';
import { removeBackground } from '../../services/backgroundRemoval';
import { useWardrobeStore, WardrobeItem } from '../../stores/wardrobeStore';

const { width } = Dimensions.get('window');

export default function ScannerScreen() {
  const { colors } = useTheme();
  const addItem = useWardrobeStore((s) => s.addItem);

  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [originalImage, setOriginalImage] = useState<string | null>(null);
  const [isRemovingBg, setIsRemovingBg] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<any>(null);
  const [isSaving, setIsSaving] = useState(false);

  const pickImage = useCallback(async (useCamera: boolean) => {
    try {
      const permission = useCamera
        ? await ImagePicker.requestCameraPermissionsAsync()
        : await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (!permission.granted) {
        Alert.alert('Permission needed', 'Please grant camera/gallery access to scan clothing.');
        return;
      }

      const result = useCamera
        ? await ImagePicker.launchCameraAsync({
            mediaTypes: ['images'],
            quality: 0.8,
            allowsEditing: true,
            aspect: [3, 4],
          })
        : await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ['images'],
            quality: 0.8,
            allowsEditing: true,
            aspect: [3, 4],
          });

      if (!result.canceled && result.assets[0]) {
        const pickedUri = result.assets[0].uri;
        setOriginalImage(pickedUri);
        setAnalysisResult(null);

        // Remove background automatically
        setIsRemovingBg(true);
        setSelectedImage(pickedUri); // show original while processing
        try {
          const cutoutUri = await removeBackground(pickedUri);
          setSelectedImage(cutoutUri);
        } catch (e) {
          console.warn('Background removal failed, using original:', e);
          // Keep the original image if removal fails
        } finally {
          setIsRemovingBg(false);
        }
      }
    } catch (error) {
      console.error('Image picker error:', error);
      Alert.alert('Error', 'Failed to pick image. Please try again.');
    }
  }, []);

  const analyzeImage = useCallback(async () => {
    // Use original image for AI analysis (background gives better context)
    const imageForAnalysis = originalImage || selectedImage;
    if (!imageForAnalysis) return;

    setIsAnalyzing(true);
    try {
      const base64 = await convertToBase64(imageForAnalysis);
      const analysis = await analyzeClothingItem(base64);
      setAnalysisResult(analysis);
    } catch (error: any) {
      Alert.alert('Analysis Failed', error.message || 'Please check your API key and try again.');
    } finally {
      setIsAnalyzing(false);
    }
  }, [selectedImage, originalImage]);

  const saveToWardrobe = useCallback(async () => {
    if (!selectedImage || !analysisResult) return;

    setIsSaving(true);
    try {
      const id = generateId();
      const fileUri = await saveImageToWardrobe(selectedImage, id);
      const category = categorizeItem(analysisResult.type);

      const item: WardrobeItem = {
        id,
        fileUri,
        type: analysisResult.type,
        colors: analysisResult.colors,
        pattern: analysisResult.pattern,
        season: analysisResult.season,
        styleTags: analysisResult.style_tags,
        description: analysisResult.description,
        category,
        createdAt: new Date().toISOString(),
      };

      await addItem(item);

      Alert.alert('Added! ✨', `${analysisResult.type} has been added to your wardrobe.`);
      setSelectedImage(null);
      setAnalysisResult(null);
    } catch (error: any) {
      Alert.alert('Save Failed', error.message || 'Failed to save item.');
    } finally {
      setIsSaving(false);
    }
  }, [selectedImage, analysisResult, addItem]);

  const resetScanner = useCallback(() => {
    setSelectedImage(null);
    setOriginalImage(null);
    setAnalysisResult(null);
  }, []);

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={[styles.headerTitle, { color: colors.text }]}>
            Scan
          </Text>
          <Text style={[styles.headerSubtitle, { color: colors.textMuted }]}>
            Add clothing to your wardrobe
          </Text>
        </View>

        {/* Image Preview / Placeholder */}
        {selectedImage ? (
          <View style={styles.previewContainer}>
            {/* Checkerboard background to show transparency */}
            <View style={[styles.checkerboard, { backgroundColor: '#f0f0f0' }]}>
              <Image source={{ uri: selectedImage }} style={styles.previewImage} />
            </View>
            {isRemovingBg && (
              <View style={[styles.bgOverlay, { backgroundColor: colors.overlay }]}>
                <ActivityIndicator size="large" color="#fff" />
                <Text style={styles.bgOverlayText}>Removing background...</Text>
              </View>
            )}
            <TouchableOpacity
              style={[styles.closeButton, { backgroundColor: colors.overlay }]}
              onPress={resetScanner}
            >
              <Ionicons name="close" size={20} color="#fff" />
            </TouchableOpacity>
          </View>
        ) : (
          <View style={[styles.placeholder, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Ionicons name="shirt-outline" size={64} color={colors.textMuted} />
            <Text style={[styles.placeholderText, { color: colors.textMuted }]}>
              Take a photo or upload from gallery
            </Text>
          </View>
        )}

        {/* Action Buttons */}
        {!selectedImage && (
          <View style={styles.actionRow}>
            <TouchableOpacity
              style={[styles.actionButton, { backgroundColor: colors.accent }]}
              onPress={() => pickImage(true)}
              activeOpacity={0.8}
            >
              <Ionicons name="camera" size={24} color="#fff" />
              <Text style={styles.actionButtonText}>Camera</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.actionButton, { backgroundColor: colors.surface, borderColor: colors.border, borderWidth: 1 }]}
              onPress={() => pickImage(false)}
              activeOpacity={0.8}
            >
              <Ionicons name="images" size={24} color={colors.text} />
              <Text style={[styles.actionButtonText, { color: colors.text }]}>Gallery</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Analyze Button */}
        {selectedImage && !analysisResult && !isRemovingBg && (
          <TouchableOpacity
            style={[styles.analyzeButton, { backgroundColor: colors.accent }]}
            onPress={analyzeImage}
            disabled={isAnalyzing}
            activeOpacity={0.8}
          >
            {isAnalyzing ? (
              <>
                <ActivityIndicator color="#fff" style={{ marginRight: 8 }} />
                <Text style={styles.analyzeButtonText}>Analyzing with AI...</Text>
              </>
            ) : (
              <>
                <Ionicons name="sparkles" size={20} color="#fff" style={{ marginRight: 8 }} />
                <Text style={styles.analyzeButtonText}>Analyze Clothing</Text>
              </>
            )}
          </TouchableOpacity>
        )}

        {/* Analysis Result */}
        {analysisResult && (
          <View style={[styles.resultCard, { backgroundColor: colors.surface, borderColor: colors.cardBorder }]}>
            <Text style={[styles.resultTitle, { color: colors.text }]}>
              ✨ Analysis Complete
            </Text>

            <View style={styles.resultRow}>
              <Text style={[styles.resultLabel, { color: colors.textMuted }]}>Type</Text>
              <Text style={[styles.resultValue, { color: colors.text }]}>
                {analysisResult.type}
              </Text>
            </View>

            <View style={styles.resultRow}>
              <Text style={[styles.resultLabel, { color: colors.textMuted }]}>Colors</Text>
              <View style={styles.tagRow}>
                {analysisResult.colors?.map((c: string, i: number) => (
                  <View key={i} style={[styles.tag, { backgroundColor: colors.accentMuted }]}>
                    <Text style={[styles.tagText, { color: colors.accentDark }]}>{c}</Text>
                  </View>
                ))}
              </View>
            </View>

            <View style={styles.resultRow}>
              <Text style={[styles.resultLabel, { color: colors.textMuted }]}>Pattern</Text>
              <Text style={[styles.resultValue, { color: colors.text }]}>
                {analysisResult.pattern}
              </Text>
            </View>

            <View style={styles.resultRow}>
              <Text style={[styles.resultLabel, { color: colors.textMuted }]}>Season</Text>
              <View style={styles.tagRow}>
                {analysisResult.season?.map((s: string, i: number) => (
                  <View key={i} style={[styles.tag, { backgroundColor: colors.secondaryLight + '44' }]}>
                    <Text style={[styles.tagText, { color: colors.secondary }]}>{s}</Text>
                  </View>
                ))}
              </View>
            </View>

            <View style={styles.resultRow}>
              <Text style={[styles.resultLabel, { color: colors.textMuted }]}>Style</Text>
              <View style={styles.tagRow}>
                {analysisResult.style_tags?.map((t: string, i: number) => (
                  <View key={i} style={[styles.tag, { backgroundColor: colors.borderLight }]}>
                    <Text style={[styles.tagText, { color: colors.textSecondary }]}>{t}</Text>
                  </View>
                ))}
              </View>
            </View>

            <View style={[styles.resultRow, { borderBottomWidth: 0 }]}>
              <Text style={[styles.resultLabel, { color: colors.textMuted }]}>Description</Text>
              <Text style={[styles.resultDescription, { color: colors.textSecondary }]}>
                {analysisResult.description}
              </Text>
            </View>

            {/* Save Button */}
            <TouchableOpacity
              style={[styles.saveButton, { backgroundColor: colors.accent }]}
              onPress={saveToWardrobe}
              disabled={isSaving}
              activeOpacity={0.8}
            >
              {isSaving ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <>
                  <Ionicons name="add-circle" size={20} color="#fff" style={{ marginRight: 8 }} />
                  <Text style={styles.saveButtonText}>Add to Wardrobe</Text>
                </>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.rescanButton}
              onPress={resetScanner}
              activeOpacity={0.7}
            >
              <Text style={[styles.rescanText, { color: colors.textMuted }]}>Scan Another</Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    padding: Spacing.base,
    paddingBottom: 40,
  },
  header: {
    marginBottom: Spacing.xl,
    marginTop: Spacing.sm,
  },
  headerTitle: {
    fontSize: 34,
    fontFamily: 'PlayfairDisplay_700Bold',
    letterSpacing: -0.5,
  },
  headerSubtitle: {
    fontSize: 15,
    fontFamily: 'Inter_400Regular',
    marginTop: 4,
  },
  placeholder: {
    height: width * 0.9,
    borderRadius: BorderRadius.xl,
    borderWidth: 2,
    borderStyle: 'dashed',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.lg,
  },
  placeholderText: {
    fontSize: 15,
    fontFamily: 'Inter_400Regular',
    marginTop: Spacing.md,
    textAlign: 'center',
  },
  previewContainer: {
    position: 'relative',
    marginBottom: Spacing.lg,
  },
  checkerboard: {
    borderRadius: BorderRadius.xl,
    overflow: 'hidden',
    // Light gray bg simulates transparency checkerboard
  },
  previewImage: {
    width: '100%',
    height: width * 0.9,
    borderRadius: BorderRadius.xl,
    resizeMode: 'contain',
  },
  bgOverlay: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: BorderRadius.xl,
    justifyContent: 'center',
    alignItems: 'center',
  },
  bgOverlayText: {
    color: '#fff',
    fontSize: 15,
    fontFamily: 'Inter_600SemiBold',
    marginTop: 12,
  },
  closeButton: {
    position: 'absolute',
    top: 12,
    right: 12,
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  actionRow: {
    flexDirection: 'row',
    gap: Spacing.md,
    marginBottom: Spacing.lg,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: BorderRadius.lg,
    gap: 8,
  },
  actionButtonText: {
    fontSize: 16,
    fontFamily: 'Inter_600SemiBold',
    color: '#fff',
  },
  analyzeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: BorderRadius.lg,
    marginBottom: Spacing.lg,
  },
  analyzeButtonText: {
    fontSize: 16,
    fontFamily: 'Inter_600SemiBold',
    color: '#fff',
  },
  resultCard: {
    borderRadius: BorderRadius.xl,
    padding: Spacing.lg,
    borderWidth: 1,
  },
  resultTitle: {
    fontSize: 20,
    fontFamily: 'PlayfairDisplay_700Bold',
    marginBottom: Spacing.base,
  },
  resultRow: {
    paddingVertical: Spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#E5E0D8',
  },
  resultLabel: {
    fontSize: 12,
    fontFamily: 'Inter_600SemiBold',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 6,
  },
  resultValue: {
    fontSize: 16,
    fontFamily: 'Inter_500Medium',
    textTransform: 'capitalize',
  },
  resultDescription: {
    fontSize: 14,
    fontFamily: 'Inter_400Regular',
    lineHeight: 20,
  },
  tagRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  tag: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: BorderRadius.full,
  },
  tagText: {
    fontSize: 13,
    fontFamily: 'Inter_500Medium',
    textTransform: 'capitalize',
  },
  saveButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: BorderRadius.lg,
    marginTop: Spacing.lg,
  },
  saveButtonText: {
    fontSize: 16,
    fontFamily: 'Inter_600SemiBold',
    color: '#fff',
  },
  rescanButton: {
    alignItems: 'center',
    paddingVertical: Spacing.md,
    marginTop: Spacing.xs,
  },
  rescanText: {
    fontSize: 14,
    fontFamily: 'Inter_500Medium',
  },
});
