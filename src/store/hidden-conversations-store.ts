import { create } from "zustand";
import { persist } from "zustand/middleware";

interface HiddenConversationsState {
  hiddenIds: string[];
  hideConversation: (id: string) => void;
  unhideConversation: (id: string) => void;
}

export const useHiddenConversationsStore = create<HiddenConversationsState>()(
  persist(
    (set) => ({
      hiddenIds: [],
      hideConversation: (id) =>
        set((state) => ({
          hiddenIds: state.hiddenIds.includes(id)
            ? state.hiddenIds
            : [...state.hiddenIds, id],
        })),
      unhideConversation: (id) =>
        set((state) => ({
          hiddenIds: state.hiddenIds.filter((h) => h !== id),
        })),
    }),
    { name: "hidden-conversations-storage" },
  ),
);
