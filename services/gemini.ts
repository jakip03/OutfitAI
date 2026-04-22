import { GoogleGenerativeAI } from '@google/generative-ai';

// IMPORTANT: Replace with your actual Gemini API key or use environment variable
const API_KEY = process.env.EXPO_PUBLIC_GEMINI_API_KEY || 'YOUR_API_KEY_HERE';

const genAI = new GoogleGenerativeAI(API_KEY);

const model = genAI.getGenerativeModel({
  model: 'gemini-2.5-flash-lite',
  generationConfig: { responseMimeType: 'application/json' },
});

export interface ClothingAnalysis {
  type: string;
  colors: string[];
  pattern: string;
  season: string[];
  style_tags: string[];
  description: string;
}

export interface OutfitSuggestion {
  items: string[];
  style_name: string;
  description: string;
  occasions: string[];
}

export interface StyleProfile {
  dominant_style: string;
  style_description: string;
  color_palette: string[];
  strengths: string[];
  gaps: string[];
  shopping_suggestions: string[];
}

/**
 * Analyze a clothing item image with Gemini Vision
 */
export async function analyzeClothingItem(base64Image: string): Promise<ClothingAnalysis> {
  try {
    const result = await model.generateContent([
      {
        inlineData: {
          mimeType: 'image/jpeg',
          data: base64Image,
        },
      },
      {
        text: `Analyze this clothing item photo and return a JSON object with:
- type: string (e.g. "t-shirt", "chinos", "sneakers", "dress", "jacket", "hoodie", "blazer", "shorts", "skirt", "boots", "sandals", "hat", "scarf", "bag", "watch", "belt")
- colors: string[] (dominant colors as color names, e.g. ["navy blue", "white"])
- pattern: string (e.g. "solid", "striped", "floral", "plaid", "polka dot", "geometric", "animal print", "denim", "camo")
- season: string[] (e.g. ["spring", "summer"])
- style_tags: string[] (e.g. ["casual", "sporty", "formal", "bohemian", "preppy", "streetwear", "minimalist", "vintage"])
- description: string (one short sentence describing the item)`,
      },
    ]);

    const text = result.response.text();
    return JSON.parse(text) as ClothingAnalysis;
  } catch (error) {
    console.error('Error analyzing clothing item:', error);
    throw new Error('Failed to analyze clothing item. Please try again.');
  }
}

/**
 * Categorize a clothing type into a wardrobe category
 */
export function categorizeItem(type: string): string {
  const typeMap: Record<string, string> = {
    't-shirt': 'Tops',
    'shirt': 'Tops',
    'blouse': 'Tops',
    'tank top': 'Tops',
    'polo': 'Tops',
    'sweater': 'Tops',
    'hoodie': 'Tops',
    'crop top': 'Tops',
    'top': 'Tops',
    'turtleneck': 'Tops',
    'vest': 'Tops',

    'pants': 'Bottoms',
    'jeans': 'Bottoms',
    'chinos': 'Bottoms',
    'shorts': 'Bottoms',
    'skirt': 'Bottoms',
    'trousers': 'Bottoms',
    'leggings': 'Bottoms',
    'joggers': 'Bottoms',
    'sweatpants': 'Bottoms',

    'sneakers': 'Shoes',
    'boots': 'Shoes',
    'sandals': 'Shoes',
    'heels': 'Shoes',
    'loafers': 'Shoes',
    'flats': 'Shoes',
    'shoes': 'Shoes',
    'slippers': 'Shoes',

    'jacket': 'Outerwear',
    'blazer': 'Outerwear',
    'coat': 'Outerwear',
    'parka': 'Outerwear',
    'windbreaker': 'Outerwear',
    'cardigan': 'Outerwear',
    'denim jacket': 'Outerwear',
    'leather jacket': 'Outerwear',

    'dress': 'Dresses',
    'jumpsuit': 'Dresses',
    'romper': 'Dresses',
    'suit': 'Dresses',

    'hat': 'Accessories',
    'cap': 'Accessories',
    'scarf': 'Accessories',
    'belt': 'Accessories',
    'watch': 'Accessories',
    'bag': 'Accessories',
    'backpack': 'Accessories',
    'sunglasses': 'Accessories',
    'jewelry': 'Accessories',
    'necklace': 'Accessories',
    'bracelet': 'Accessories',
    'earrings': 'Accessories',
    'tie': 'Accessories',
    'gloves': 'Accessories',
  };

  const lower = type.toLowerCase().trim();
  return typeMap[lower] || 'Tops';
}

/**
 * Generate outfit suggestions based on wardrobe and a selected item
 */
export async function generateOutfitSuggestions(
  wardrobeItems: Array<{ id: string; type: string; colors: string[]; pattern: string; season: string[]; style_tags: string[]; category: string }>,
  selectedItem?: { id: string; type: string; colors: string[]; pattern: string; season: string[]; style_tags: string[] }
): Promise<OutfitSuggestion[]> {
  try {
    const prompt = selectedItem
      ? `Given this wardrobe: ${JSON.stringify(wardrobeItems)}
The user wants to build an outfit around: ${JSON.stringify(selectedItem)}
Suggest 3-5 outfit combinations. Return a JSON array where each outfit object has:
- items: string[] (item IDs to include, MUST be valid IDs from the wardrobe)
- style_name: string (e.g. "Smart Casual", "Casual Chic", "Street Style")
- description: string (2 sentences max explaining why these pieces work together)
- occasions: string[] (e.g. ["office", "brunch", "date night", "gym", "weekend"])
Each outfit should include at least 2 items and ideally cover different body areas (top, bottom, shoes).`
      : `Given this wardrobe: ${JSON.stringify(wardrobeItems)}
The user wants a surprise outfit. Suggest 3-5 creative outfit combinations. Return a JSON array where each outfit object has:
- items: string[] (item IDs to include, MUST be valid IDs from the wardrobe)
- style_name: string (e.g. "Smart Casual", "Casual Chic", "Street Style")
- description: string (2 sentences max explaining why these pieces work together)
- occasions: string[] (e.g. ["office", "brunch", "date night", "gym", "weekend"])
Each outfit should include at least 2 items and ideally cover different body areas (top, bottom, shoes).`;

    const result = await model.generateContent(prompt);
    const text = result.response.text();
    return JSON.parse(text) as OutfitSuggestion[];
  } catch (error) {
    console.error('Error generating outfit suggestions:', error);
    throw new Error('Failed to generate outfit suggestions. Please try again.');
  }
}

/**
 * Generate a style profile based on the full wardrobe
 */
export async function generateStyleProfile(
  wardrobeItems: Array<{ type: string; colors: string[]; pattern: string; season: string[]; style_tags: string[]; category: string }>
): Promise<StyleProfile> {
  try {
    const result = await model.generateContent(`
Analyze this wardrobe and create a style profile: ${JSON.stringify(wardrobeItems)}
Return a JSON object with:
- dominant_style: string (the main style aesthetic, e.g. "Casual Minimalist", "Urban Streetwear", "Classic Preppy")
- style_description: string (2-3 sentences describing the user's overall style personality)
- color_palette: string[] (the user's most common colors)
- strengths: string[] (what the wardrobe does well, 2-3 items)
- gaps: string[] (what's missing to create more complete outfits, 2-3 items)
- shopping_suggestions: string[] (generic categories of items worth buying, no brand names, 3-4 items)
Be encouraging and fashion-forward in your tone.`);

    const text = result.response.text();
    return JSON.parse(text) as StyleProfile;
  } catch (error) {
    console.error('Error generating style profile:', error);
    throw new Error('Failed to generate style profile. Please try again.');
  }
}
