"use client";

import { type ReactNode, useEffect } from "react";
import { type InfiniteData, useQueryClient } from "@tanstack/react-query";
import { io } from "socket.io-client";
import { conversationsQueryKey } from "@/hooks/use-conversations";
import { messagesQueryKey } from "@/hooks/use-messages";
import type { Message, MessagePage } from "@/lib/types";
import { useAuthStore } from "@/store/auth-store";
import { useHiddenConversationsStore } from "@/store/hidden-conversations-store";
import { useSocketStore } from "@/store/socket-store";

function upsertMessageIntoCache(
  queryClient: ReturnType<typeof useQueryClient>,
  message: Message,
) {
  const key = messagesQueryKey(message.conversation);
  const existing = queryClient.getQueryData<InfiniteData<MessagePage>>(key);

  if (!existing) return;

  const alreadyExists = existing.pages.some((page) =>
    page.messages.some((m) => m._id === message._id),
  );
  if (alreadyExists) return;

  const pages = [...existing.pages];
  const lastIndex = pages.length - 1;
  pages[lastIndex] = {
    ...pages[lastIndex],
    messages: [...pages[lastIndex].messages, message],
  };
  queryClient.setQueryData(key, { ...existing, pages });
}

export function SocketProvider({ children }: { children: ReactNode }) {
  const token = useAuthStore((s) => s.token);
  const queryClient = useQueryClient();
  const setStatus = useSocketStore((s) => s.setStatus);

  useEffect(() => {
    if (!token) {
      setStatus("disconnected");
      return;
    }

    const socket = io(process.env.NEXT_PUBLIC_SOCKET_URL!, {
      auth: { token },
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
    });

    socket.on("connect", () => setStatus("connected"));
    socket.on("disconnect", () => setStatus("disconnected"));
    socket.on("connect_error", () => setStatus("error"));

    socket.on("message:new", (message: Message) => {
      upsertMessageIntoCache(queryClient, message);
      queryClient.invalidateQueries({ queryKey: conversationsQueryKey });
    });

    socket.on("conversation:updated", () => {
      queryClient.invalidateQueries({ queryKey: conversationsQueryKey });
    });

    socket.on("message:new", (message: Message) => {
      upsertMessageIntoCache(queryClient, message);
      useHiddenConversationsStore
        .getState()
        .unhideConversation(message.conversation);
      queryClient.invalidateQueries({ queryKey: conversationsQueryKey });
    });

    return () => {
      socket.disconnect();
    };
  }, [token, queryClient, setStatus]);

  return <>{children}</>;
}
