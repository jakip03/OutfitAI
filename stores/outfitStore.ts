import { create } from 'zustand';
import {
  getAllOutfits,
  getFavoriteOutfits,
  insertOutfit,
  deleteOutfit as dbDeleteOutfit,
  toggleOutfitFavorite,
  setOutfitWornDate,
  getOutfitItems,
  getOutfitsByDate,
  OutfitRow,
  WardrobeItemRow,
} from '../services/database';

export interface Outfit {
  id: string;
  styleName: string;
  description: string;
  occasions: string[];
  isFavorite: boolean;
  wornDate: string | null;
  createdAt: string;
  itemIds: string[];
}

function rowToOutfit(row: OutfitRow): Outfit {
  return {
    id: row.id,
    styleName: row.style_name,
    description: row.description,
    occasions: JSON.parse(row.occasions),
    isFavorite: row.is_favorite === 1,
    wornDate: row.worn_date,
    createdAt: row.created_at,
    itemIds: [],
  };
}

interface OutfitState {
  outfits: Outfit[];
  favorites: Outfit[];
  isLoading: boolean;
  loadOutfits: () => Promise<void>;
  loadFavorites: () => Promise<void>;
  addOutfit: (outfit: Outfit) => Promise<void>;
  removeOutfit: (id: string) => Promise<void>;
  toggleFavorite: (id: string) => Promise<void>;
  markWorn: (id: string, date: string) => Promise<void>;
  getOutfitsForDate: (date: string) => Promise<Outfit[]>;
}

export const useOutfitStore = create<OutfitState>((set, get) => ({
  outfits: [],
  favorites: [],
  isLoading: false,

  loadOutfits: async () => {
    set({ isLoading: true });
    try {
      const rows = await getAllOutfits();
      const outfits: Outfit[] = [];
      for (const row of rows) {
        const outfit = rowToOutfit(row);
        const items = await getOutfitItems(row.id);
        outfit.itemIds = items.map((i) => i.id);
        outfits.push(outfit);
      }
      set({ outfits, isLoading: false });
    } catch (error) {
      console.error('Failed to load outfits:', error);
      set({ isLoading: false });
    }
  },

  loadFavorites: async () => {
    try {
      const rows = await getFavoriteOutfits();
      const favorites: Outfit[] = [];
      for (const row of rows) {
        const outfit = rowToOutfit(row);
        const items = await getOutfitItems(row.id);
        outfit.itemIds = items.map((i) => i.id);
        favorites.push(outfit);
      }
      set({ favorites });
    } catch (error) {
      console.error('Failed to load favorites:', error);
    }
  },

  addOutfit: async (outfit: Outfit) => {
    try {
      await insertOutfit(
        {
          id: outfit.id,
          style_name: outfit.styleName,
          description: outfit.description,
          occasions: JSON.stringify(outfit.occasions),
          is_favorite: outfit.isFavorite ? 1 : 0,
          worn_date: outfit.wornDate,
          created_at: outfit.createdAt,
        },
        outfit.itemIds
      );
      set((state) => ({ outfits: [outfit, ...state.outfits] }));
    } catch (error) {
      console.error('Failed to add outfit:', error);
    }
  },

  removeOutfit: async (id: string) => {
    try {
      await dbDeleteOutfit(id);
      set((state) => ({
        outfits: state.outfits.filter((o) => o.id !== id),
        favorites: state.favorites.filter((o) => o.id !== id),
      }));
    } catch (error) {
      console.error('Failed to remove outfit:', error);
    }
  },

  toggleFavorite: async (id: string) => {
    const outfit = get().outfits.find((o) => o.id === id);
    if (!outfit) return;
    const newFav = !outfit.isFavorite;
    try {
      await toggleOutfitFavorite(id, newFav);
      set((state) => ({
        outfits: state.outfits.map((o) =>
          o.id === id ? { ...o, isFavorite: newFav } : o
        ),
        favorites: newFav
          ? [...state.favorites, { ...outfit, isFavorite: true }]
          : state.favorites.filter((o) => o.id !== id),
      }));
    } catch (error) {
      console.error('Failed to toggle favorite:', error);
    }
  },

  markWorn: async (id: string, date: string) => {
    try {
      await setOutfitWornDate(id, date);
      set((state) => ({
        outfits: state.outfits.map((o) =>
          o.id === id ? { ...o, wornDate: date } : o
        ),
      }));
    } catch (error) {
      console.error('Failed to mark outfit as worn:', error);
    }
  },

  getOutfitsForDate: async (date: string) => {
    try {
      const rows = await getOutfitsByDate(date);
      const outfits: Outfit[] = [];
      for (const row of rows) {
        const outfit = rowToOutfit(row);
        const items = await getOutfitItems(row.id);
        outfit.itemIds = items.map((i) => i.id);
        outfits.push(outfit);
      }
      return outfits;
    } catch (error) {
      console.error('Failed to get outfits for date:', error);
      return [];
    }
  },
}));
