import type { User } from "@/lib/types";
import { apiClient } from "./client";

export const usersApi = {
  search: async (query: string): Promise<User[]> => {
    const response = await apiClient.get<User[]>("/users/search", {
      params: { q: query },
    });
    return response.data;
  },
};
