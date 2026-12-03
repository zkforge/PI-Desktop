import { create } from "zustand";
import { loadStoredModels, saveStoredModels, type RecentModel } from "../../../../lib/recent-models";

const KEY = "pi.desktop.pinnedModels";
/** Reuse the recent-model persistence boundary, validation and ordering. */
export const usePinnedModels = create<{ pins: RecentModel[]; save: (pins: RecentModel[]) => void }>((set) => ({
  pins: loadStoredModels(KEY, 4),
  save: pins => { saveStoredModels(KEY, pins); set({ pins }); },
}));
