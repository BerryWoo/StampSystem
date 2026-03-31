import { create } from 'zustand';
import type { PDFFile, StampImage, AppConfig, CustomStamp } from '../types';

interface AppState {
  pdfFiles: PDFFile[];
  currentPdfIndex: number;
  stampImages: StampImage[];
  currentStampIndex: number;
  currentPage: number;
  customStamps: CustomStamp[];
  flashingStampId: string | null;
  config: AppConfig;
  processing: boolean;

  customStampsHistory: CustomStamp[][];
  customStampsPointer: number;

  isAuthenticated: boolean;
  sessionToken: string | null;

  setPdfFiles: (files: PDFFile[]) => void;
  addPdfFiles: (files: PDFFile[]) => void;
  removePdfFile: (index: number) => void;
  setCurrentPdfIndex: (index: number) => void;
  setStampImages: (images: StampImage[]) => void;
  addStampImage: (stamp: StampImage) => void;
  removeStampImage: (id: string) => void;
  setCurrentStampIndex: (index: number) => void;
  setCurrentPage: (page: number) => void;
  setCustomStamps: (stamps: CustomStamp[]) => void;
  addCustomStamp: (stamp: CustomStamp) => void;
  removeCustomStamp: (index: number) => void;
  clearCustomStamps: () => void;
  undoCustomStamps: () => void;
  redoCustomStamps: () => void;
  canUndoCustomStamps: () => boolean;
  canRedoCustomStamps: () => boolean;
  setFlashingStampId: (id: string | null) => void;
  updateConfig: (partial: Partial<AppConfig>) => void;
  setProcessing: (processing: boolean) => void;
  login: (username: string, password: string) => Promise<boolean>;
  logout: () => void;
}

const defaultConfig: AppConfig = {
  overlay: true,
  stampConfig: {
    size: 40,
    rotation: 0,
    opacity: 100,
  },
  seamStamp: {
    enabled: false,
    mode: 'all',
    maxSplit: 20,
    position: 'right',
    verticalPercent: 50,
    rotateEdge: false,
  },
  normalStamp: {
    enabled: true,
    mode: 'last',
  },
};

const MAX_HISTORY = 50;

export const useStore = create<AppState>((set, get) => ({
  pdfFiles: [],
  currentPdfIndex: 0,
  stampImages: [],
  currentStampIndex: 0,
  currentPage: 1,
  customStamps: [],
  flashingStampId: null,
  config: defaultConfig,
  processing: false,
  customStampsHistory: [[]],
  customStampsPointer: 0,
  isAuthenticated: !__AUTH_ENABLED__,
  sessionToken: null,

  setPdfFiles: (pdfFiles) => set({ pdfFiles }),
  addPdfFiles: (files) => set((state) => ({ pdfFiles: [...state.pdfFiles, ...files] })),
  removePdfFile: (index) =>
    set((state) => ({
      pdfFiles: state.pdfFiles.filter((_, i) => i !== index),
    })),
  setCurrentPdfIndex: (currentPdfIndex) => set({ currentPdfIndex }),
  setStampImages: (stampImages) => set({ stampImages }),
  addStampImage: (stamp) => set((state) => ({ stampImages: [...state.stampImages, stamp] })),
  removeStampImage: (id) =>
    set((state) => {
      const newImages = state.stampImages.filter((s) => s.id !== id);
      const newIndex = Math.min(state.currentStampIndex, Math.max(0, newImages.length - 1));
      return { stampImages: newImages, currentStampIndex: newIndex };
    }),
  setCurrentStampIndex: (currentStampIndex) => set({ currentStampIndex }),
  setCurrentPage: (currentPage) => set({ currentPage }),
  setCustomStamps: (customStamps) => {
    const { customStampsHistory, customStampsPointer } = get();
    const newHistory = customStampsHistory.slice(0, customStampsPointer + 1);
    newHistory.push(customStamps);
    if (newHistory.length > MAX_HISTORY) newHistory.shift();
    set({
      customStamps,
      customStampsHistory: newHistory,
      customStampsPointer: Math.min(customStampsPointer + 1, MAX_HISTORY - 1),
    });
  },
  addCustomStamp: (stamp) => {
    const { customStamps, customStampsHistory, customStampsPointer } = get();
    const newStamps = [...customStamps, stamp];
    const newHistory = customStampsHistory.slice(0, customStampsPointer + 1);
    newHistory.push(newStamps);
    if (newHistory.length > MAX_HISTORY) newHistory.shift();
    set({
      customStamps: newStamps,
      customStampsHistory: newHistory,
      customStampsPointer: Math.min(customStampsPointer + 1, MAX_HISTORY - 1),
    });
  },
  removeCustomStamp: (index) => {
    const { customStamps, customStampsHistory, customStampsPointer } = get();
    const newStamps = customStamps.filter((_, i) => i !== index);
    const newHistory = customStampsHistory.slice(0, customStampsPointer + 1);
    newHistory.push(newStamps);
    if (newHistory.length > MAX_HISTORY) newHistory.shift();
    set({
      customStamps: newStamps,
      customStampsHistory: newHistory,
      customStampsPointer: Math.min(customStampsPointer + 1, MAX_HISTORY - 1),
    });
  },
  clearCustomStamps: () => {
    const { customStampsHistory, customStampsPointer } = get();
    const newHistory = customStampsHistory.slice(0, customStampsPointer + 1);
    newHistory.push([]);
    if (newHistory.length > MAX_HISTORY) newHistory.shift();
    set({
      customStamps: [],
      customStampsHistory: newHistory,
      customStampsPointer: Math.min(customStampsPointer + 1, MAX_HISTORY - 1),
    });
  },
  undoCustomStamps: () => {
    const { customStampsPointer, customStampsHistory } = get();
    if (customStampsPointer > 0) {
      const newPointer = customStampsPointer - 1;
      set({
        customStampsPointer: newPointer,
        customStamps: customStampsHistory[newPointer],
      });
    }
  },
  redoCustomStamps: () => {
    const { customStampsPointer, customStampsHistory } = get();
    if (customStampsPointer < customStampsHistory.length - 1) {
      const newPointer = customStampsPointer + 1;
      set({
        customStampsPointer: newPointer,
        customStamps: customStampsHistory[newPointer],
      });
    }
  },
  canUndoCustomStamps: () => get().customStampsPointer > 0,
  canRedoCustomStamps: () => get().customStampsPointer < get().customStampsHistory.length - 1,
  setFlashingStampId: (flashingStampId) => set({ flashingStampId }),
  updateConfig: (partial) => set((state) => ({ config: { ...state.config, ...partial } })),
  setProcessing: (processing) => set({ processing }),

  login: async (username: string, password: string) => {
    const { verifyCredentials } = await import('../services/authService');
    const valid = await verifyCredentials(username, password);
    if (valid) {
      const token = crypto.randomUUID();
      set({ isAuthenticated: true, sessionToken: token });
    }
    return valid;
  },
  logout: () => {
    set({ isAuthenticated: false, sessionToken: null });
  },
}));
