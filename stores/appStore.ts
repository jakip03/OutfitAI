import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface AppState {
  hasOnboarded: boolean;
  setHasOnboarded: (value: boolean) => void;
  loadOnboardingStatus: () => Promise<void>;
}

export const useAppStore = create<AppState>((set) => ({
  hasOnboarded: false,

  setHasOnboarded: async (value: boolean) => {
    set({ hasOnboarded: value });
    await AsyncStorage.setItem('hasOnboarded', JSON.stringify(value));
  },

  loadOnboardingStatus: async () => {
    try {
      const stored = await AsyncStorage.getItem('hasOnboarded');
      if (stored !== null) {
        set({ hasOnboarded: JSON.parse(stored) });
      }
    } catch (error) {
      console.error('Failed to load onboarding status:', error);
    }
  },
}));
