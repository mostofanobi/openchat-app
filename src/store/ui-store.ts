import { create } from "zustand";

interface UIState {
  activeConversationId: string | null;
  isMobileSidebarOpen: boolean;
  setActiveConversationId: (id: string | null) => void;
  setMobileSidebarOpen: (open: boolean) => void;
}

export const useUIStore = create<UIState>((set) => ({
  activeConversationId: null,
  isMobileSidebarOpen: false,
  setActiveConversationId: (id) =>
    set({ activeConversationId: id, isMobileSidebarOpen: false }),
  setMobileSidebarOpen: (open) => set({ isMobileSidebarOpen: open }),
}));
