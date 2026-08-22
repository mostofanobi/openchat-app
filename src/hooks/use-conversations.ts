import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { conversationsApi } from "@/lib/api/conversations";
import { useUsersCacheStore } from "@/store/users-cache-store";

export const conversationsQueryKey = ["conversations"] as const;

export function useConversations() {
  const addUsers = useUsersCacheStore((s) => s.addUsers);

  const result = useQuery({
    queryKey: conversationsQueryKey,
    queryFn: conversationsApi.list,
    staleTime: 15 * 1000,
  });

  useEffect(() => {
    if (!result.data) return;
    const directParticipants = result.data
      .filter((c) => c.type === "direct")
      .map((c) => c.participant);
    if (directParticipants.length > 0) addUsers(directParticipants);
  }, [result.data, addUsers]);

  return result;
}
