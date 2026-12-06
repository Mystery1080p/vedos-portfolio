import { create } from "zustand";
import { persist } from "zustand/middleware";
import {
  DEFAULT_FONT_SCALE,
  DEFAULT_WALLPAPER_ID,
  FONT_SCALE_MAX,
  FONT_SCALE_MIN,
  FONT_SCALE_STEP,
} from "../lib/constants";

const clampFontScale = (value) =>
  Math.min(FONT_SCALE_MAX, Math.max(FONT_SCALE_MIN, value));

const initialPreferences = () => ({
  wallpaperId: DEFAULT_WALLPAPER_ID,
  customWallpaperUrl: null,
  customWallpaperName: null,
  fontScale: DEFAULT_FONT_SCALE,
  soundEnabled: true,
  reducedMotionOverride: false,
  systemTimeOffsetMs: 0,
  isStartMenuOpen: false,
  selectedPropertyItemId: null,
  aboutActiveTab: "profile",
  desktopShortcutIds: [],
  desktopShortcutPositions: {},
});

export const useSystemStore = create(
  persist(
    (set) => ({
      ...initialPreferences(),

      setWallpaperId: (wallpaperId) => set({ wallpaperId }),

      setCustomWallpaper: ({ url, name }) =>
        set({
          wallpaperId: "custom",
          customWallpaperUrl: url,
          customWallpaperName: name,
        }),

      clearCustomWallpaper: () =>
        set((state) => ({
          customWallpaperUrl: null,
          customWallpaperName: null,
          wallpaperId:
            state.wallpaperId === "custom"
              ? DEFAULT_WALLPAPER_ID
              : state.wallpaperId,
        })),

      increaseFontScale: () =>
        set((state) => ({
          fontScale: Number(
            clampFontScale(state.fontScale + FONT_SCALE_STEP).toFixed(2)
          ),
        })),

      decreaseFontScale: () =>
        set((state) => ({
          fontScale: Number(
            clampFontScale(state.fontScale - FONT_SCALE_STEP).toFixed(2)
          ),
        })),

      resetFontScale: () => set({ fontScale: DEFAULT_FONT_SCALE }),

      setSoundEnabled: (soundEnabled) => set({ soundEnabled }),

      setAboutActiveTab: (aboutActiveTab) =>
  set({ aboutActiveTab }),

      setReducedMotionOverride: (reducedMotionOverride) =>
        set({ reducedMotionOverride }),

      setSystemTimeOffsetMs: (systemTimeOffsetMs) =>
        set({ systemTimeOffsetMs }),

      toggleStartMenu: () =>
        set((state) => ({
          isStartMenuOpen: !state.isStartMenuOpen,
        })),

      closeStartMenu: () => set({ isStartMenuOpen: false }),

      setSelectedPropertyItemId: (selectedPropertyItemId) =>
        set({ selectedPropertyItemId }),

      addDesktopShortcut: (nodeId) =>
        set((state) => {
          if (!nodeId || state.desktopShortcutIds.includes(nodeId)) {
            return state;
          }

          return {
            desktopShortcutIds: [...state.desktopShortcutIds, nodeId],
          };
        }),

      removeDesktopShortcut: (nodeId) =>
        set((state) => {
          const positions = { ...state.desktopShortcutPositions };
          delete positions[nodeId];

          return {
            desktopShortcutIds: state.desktopShortcutIds.filter(
              (id) => id !== nodeId
            ),
            desktopShortcutPositions: positions,
          };
        }),

      setDesktopShortcutPosition: (nodeId, position) =>
        set((state) => {
          if (
            !nodeId ||
            !position ||
            !Number.isFinite(position.x) ||
            !Number.isFinite(position.y)
          ) {
            return state;
          }

          return {
            desktopShortcutPositions: {
              ...state.desktopShortcutPositions,
              [nodeId]: {
                x: Math.max(0, Math.round(position.x)),
                y: Math.max(0, Math.round(position.y)),
              },
            },
          };
        }),

      resetDesktopShortcutPositions: () =>
        set({ desktopShortcutPositions: {} }),

      resetSystemPreferences: () => set(initialPreferences()),
    }),
    {
      name: "oxygenos-system-preferences",

      partialize: (state) => ({
        wallpaperId:
          state.wallpaperId === "custom"
            ? DEFAULT_WALLPAPER_ID
            : state.wallpaperId,
        fontScale: state.fontScale,
        soundEnabled: state.soundEnabled,
        reducedMotionOverride: state.reducedMotionOverride,
        systemTimeOffsetMs: state.systemTimeOffsetMs,
        desktopShortcutIds: state.desktopShortcutIds,
        desktopShortcutPositions: state.desktopShortcutPositions,
      }),
    }
  )
);