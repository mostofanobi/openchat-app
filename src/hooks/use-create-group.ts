import { useRouter } from "next/navigation";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { conversationsQueryKey } from "@/hooks/use-conversations";
import { conversationsApi } from "@/lib/api/conversations";
import type { User } from "@/lib/types";
import { useUsersCacheStore } from "@/store/users-cache-store";

export function useCreateGroup() {
  const queryClient = useQueryClient();
  const router = useRouter();
  const addUsers = useUsersCacheStore((s) => s.addUsers);

  return useMutation({
    mutationFn: ({
      name,
      participants,
    }: {
      name: string;
      participants: User[];
    }) =>
      conversationsApi.createGroup(
        name,
        participants.map((p) => p._id),
      ),
    onSuccess: (conversation, variables) => {
      addUsers(variables.participants);
      queryClient.invalidateQueries({ queryKey: conversationsQueryKey });
      router.push(`/conversations/${conversation._id}`);
    },
    onError: (error) => {
      toast.error("Couldn't create group", { description: error.message });
    },
  });
}
