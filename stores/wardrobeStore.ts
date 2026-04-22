import { create } from 'zustand';
import {
  getAllWardrobeItems,
  insertWardrobeItem,
  deleteWardrobeItem as dbDeleteItem,
  WardrobeItemRow,
} from '../services/database';
import { deleteWardrobeImage } from '../services/imageUtils';

export interface WardrobeItem {
  id: string;
  fileUri: string;
  type: string;
  colors: string[];
  pattern: string;
  season: string[];
  styleTags: string[];
  description: string;
  category: string;
  createdAt: string;
}

function rowToItem(row: WardrobeItemRow): WardrobeItem {
  return {
    id: row.id,
    fileUri: row.file_uri,
    type: row.type,
    colors: JSON.parse(row.colors),
    pattern: row.pattern,
    season: JSON.parse(row.season),
    styleTags: JSON.parse(row.style_tags),
    description: row.description,
    category: row.category,
    createdAt: row.created_at,
  };
}

interface WardrobeState {
  items: WardrobeItem[];
  isLoading: boolean;
  selectedCategory: string;
  loadItems: () => Promise<void>;
  addItem: (item: WardrobeItem) => Promise<void>;
  removeItem: (id: string) => Promise<void>;
  setSelectedCategory: (category: string) => void;
  getItemsByCategory: (category: string) => WardrobeItem[];
  getItemById: (id: string) => WardrobeItem | undefined;
}

export const useWardrobeStore = create<WardrobeState>((set, get) => ({
  items: [],
  isLoading: false,
  selectedCategory: 'All',

  loadItems: async () => {
    set({ isLoading: true });
    try {
      const rows = await getAllWardrobeItems();
      const items = rows.map(rowToItem);
      set({ items, isLoading: false });
    } catch (error) {
      console.error('Failed to load wardrobe items:', error);
      set({ isLoading: false });
    }
  },

  addItem: async (item: WardrobeItem) => {
    try {
      await insertWardrobeItem({
        id: item.id,
        file_uri: item.fileUri,
        type: item.type,
        colors: JSON.stringify(item.colors),
        pattern: item.pattern,
        season: JSON.stringify(item.season),
        style_tags: JSON.stringify(item.styleTags),
        description: item.description,
        category: item.category,
        created_at: item.createdAt,
        updated_at: item.createdAt,
      });
      set((state) => ({ items: [item, ...state.items] }));
    } catch (error) {
      console.error('Failed to add wardrobe item:', error);
    }
  },

  removeItem: async (id: string) => {
    try {
      await dbDeleteItem(id);
      deleteWardrobeImage(id);
      set((state) => ({ items: state.items.filter((item) => item.id !== id) }));
    } catch (error) {
      console.error('Failed to remove wardrobe item:', error);
    }
  },

  setSelectedCategory: (category: string) => set({ selectedCategory: category }),

  getItemsByCategory: (category: string) => {
    const { items } = get();
    if (category === 'All') return items;
    return items.filter((item) => item.category === category);
  },

  getItemById: (id: string) => {
    return get().items.find((item) => item.id === id);
  },
}));
