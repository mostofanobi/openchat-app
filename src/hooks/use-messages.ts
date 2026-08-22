import { useInfiniteQuery } from "@tanstack/react-query";
import { conversationsApi } from "@/lib/api/conversations";
import type { Message } from "@/lib/types";

export function messagesQueryKey(conversationId: string) {
  return ["conversations", conversationId, "messages"] as const;
}

export function useMessages(conversationId: string | null) {
  return useInfiniteQuery({
    queryKey: conversationId
      ? messagesQueryKey(conversationId)
      : ["conversations", "none", "messages"],
    queryFn: ({ pageParam }) =>
      conversationsApi.getMessages(conversationId as string, pageParam),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (lastPage) => lastPage.nextCursor ?? undefined,
    enabled: !!conversationId,
    staleTime: 10 * 1000,
  });
}
export function flattenMessagePages(
  pages: { messages: Message[] }[] | undefined,
): Message[] {
  if (!pages) return [];
  const seen = new Map<string, Message>();
  for (const page of pages) {
    for (const message of page.messages) {
      seen.set(message._id, message);
    }
  }
  return Array.from(seen.values()).sort(
    (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
  );
}
