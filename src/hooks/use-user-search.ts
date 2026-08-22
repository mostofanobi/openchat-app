import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { usersApi } from "@/lib/api/users";
import { useAuthStore } from "@/store/auth-store";
import { useUsersCacheStore } from "@/store/users-cache-store";
import { useDebounce } from "./use-debounce";

export function useUserSearch(query: string) {
  const debouncedQuery = useDebounce(query, 300);
  const currentUserId = useAuthStore((s) => s.user?._id);
  const addUsers = useUsersCacheStore((s) => s.addUsers);

  const result = useQuery({
    queryKey: ["users", "search", debouncedQuery],
    queryFn: () => usersApi.search(debouncedQuery),
    enabled: debouncedQuery.trim().length > 0,
    select: (users) => users.filter((u) => u._id !== currentUserId),
    staleTime: 30 * 1000,
  });

  useEffect(() => {
    if (result.data) addUsers(result.data);
  }, [result.data, addUsers]);

  return result;
}
