import { useRouter } from "next/navigation";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { conversationsQueryKey } from "@/hooks/use-conversations";
import { conversationsApi } from "@/lib/api/conversations";
import { useUsersCacheStore } from "@/store/users-cache-store";

export function useStartConversation() {
  const queryClient = useQueryClient();
  const router = useRouter();
  const addUsers = useUsersCacheStore((s) => s.addUsers);

  return useMutation({
    mutationFn: (userId: string) => conversationsApi.startDirect(userId),
    onSuccess: (conversation) => {
      addUsers([conversation.participant]);
      queryClient.invalidateQueries({ queryKey: conversationsQueryKey });
      router.push(`/conversations/${conversation._id}`);
    },
    onError: (error) => {
      toast.error("Couldn't start conversation", {
        description: error.message,
      });
    },
  });
}
