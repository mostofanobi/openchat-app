import {
  type InfiniteData,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";
import { conversationsQueryKey } from "@/hooks/use-conversations";
import { messagesQueryKey } from "@/hooks/use-messages";
import { messagesApi } from "@/lib/api/messages";
import type { Message, MessagePage } from "@/lib/types";
import { useAuthStore } from "@/store/auth-store";

function makeTempId() {
  return `temp-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

export function useSendMessage(conversationId: string) {
  const queryClient = useQueryClient();
  const currentUserId = useAuthStore((s) => s.user?._id);
  const queryKey = messagesQueryKey(conversationId);

  return useMutation({
    mutationFn: (text: string) => messagesApi.send(conversationId, text),

    onMutate: async (text: string) => {
      await queryClient.cancelQueries({ queryKey });

      const previousData =
        queryClient.getQueryData<InfiniteData<MessagePage>>(queryKey);
      const tempId = makeTempId();

      const optimisticMessage: Message = {
        _id: tempId,
        conversation: conversationId,
        sender: currentUserId ?? "unknown",
        text,
        createdAt: new Date().toISOString(),
        status: "pending",
      };

      queryClient.setQueryData<InfiniteData<MessagePage>>(queryKey, (old) => {
        if (!old || old.pages.length === 0) {
          return {
            pages: [{ messages: [optimisticMessage], nextCursor: null }],
            pageParams: [undefined],
          };
        }
        const pages = [...old.pages];
        const lastIndex = pages.length - 1;
        pages[lastIndex] = {
          ...pages[lastIndex],
          messages: [...pages[lastIndex].messages, optimisticMessage],
        };
        return { ...old, pages };
      });

      return { previousData, tempId };
    },

    onSuccess: (serverMessage, _text, context) => {
      queryClient.setQueryData<InfiniteData<MessagePage>>(queryKey, (old) => {
        if (!old) return old;
        return {
          ...old,
          pages: old.pages.map((page) => ({
            ...page,
            messages: page.messages.map((m) =>
              m._id === context?.tempId ? serverMessage : m,
            ),
          })),
        };
      });

      queryClient.invalidateQueries({ queryKey: conversationsQueryKey });
    },

    onError: (_err, _text, context) => {
      queryClient.setQueryData<InfiniteData<MessagePage>>(queryKey, (old) => {
        if (!old) return context?.previousData ?? old;
        return {
          ...old,
          pages: old.pages.map((page) => ({
            ...page,
            messages: page.messages.map((m) =>
              m._id === context?.tempId
                ? { ...m, status: "failed" as const }
                : m,
            ),
          })),
        };
      });
    },
  });
}
