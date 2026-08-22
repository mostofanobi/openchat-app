import { create } from "zustand";
import type { User } from "@/lib/types";

interface UsersCacheState {
  usersById: Record<string, User>;
  addUsers: (users: User[]) => void;
}

export const useUsersCacheStore = create<UsersCacheState>((set) => ({
  usersById: {},
  addUsers: (users) =>
    set((state) => {
      const next = { ...state.usersById };
      for (const user of users) {
        if (user && user._id) {
          next[user._id] = user;
        }
      }
      return { usersById: next };
    }),
}));
