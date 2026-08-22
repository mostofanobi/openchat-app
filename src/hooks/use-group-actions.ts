import { useRouter } from "next/navigation";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { conversationsQueryKey } from "@/hooks/use-conversations";
import { conversationsApi } from "@/lib/api/conversations";
import type { User } from "@/lib/types";
import { useAuthStore } from "@/store/auth-store";
import { useUsersCacheStore } from "@/store/users-cache-store";

export function useAddParticipants(conversationId: string) {
  const queryClient = useQueryClient();
  const addUsers = useUsersCacheStore((s) => s.addUsers);

  return useMutation({
    mutationFn: (participants: User[]) =>
      conversationsApi.addParticipants(
        conversationId,
        participants.map((p) => p._id),
      ),
    onSuccess: (_data, participants) => {
      addUsers(participants);
      queryClient.invalidateQueries({ queryKey: conversationsQueryKey });
      toast.success("Members added");
    },
    onError: (error) =>
      toast.error("Couldn't add members", { description: error.message }),
  });
}

export function useRemoveParticipant(conversationId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (userId: string) =>
      conversationsApi.removeParticipant(conversationId, userId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: conversationsQueryKey });
      toast.success("Member removed");
    },
    onError: (error) =>
      toast.error("Couldn't remove member", { description: error.message }),
  });
}

export function usePromoteAdmin(conversationId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (userId: string) =>
      conversationsApi.promoteAdmin(conversationId, userId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: conversationsQueryKey });
      toast.success("Promoted to admin");
    },
    onError: (error) =>
      toast.error("Couldn't promote member", { description: error.message }),
  });
}

export function useRenameGroup(conversationId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (name: string) => conversationsApi.rename(conversationId, name),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: conversationsQueryKey });
      toast.success("Group renamed");
    },
    onError: (error) =>
      toast.error("Couldn't rename group", { description: error.message }),
  });
}

export function useLeaveGroup(conversationId: string) {
  const queryClient = useQueryClient();
  const router = useRouter();
  const currentUserId = useAuthStore((s) => s.user?._id);

  return useMutation({
    mutationFn: () => {
      if (!currentUserId) throw new Error("Not authenticated");
      return conversationsApi.removeParticipant(conversationId, currentUserId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: conversationsQueryKey });
      router.push("/");
      toast.success("Left group");
    },
    onError: (error) =>
      toast.error("Couldn't leave group", { description: error.message }),
  });
}
