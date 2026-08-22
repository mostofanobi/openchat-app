"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { AlertCircle, ArrowDown, Loader2, MessageSquare } from "lucide-react";
import { MessageBubble } from "@/components/message-bubble";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { flattenMessagePages, useMessages } from "@/hooks/use-messages";

const NEAR_BOTTOM_THRESHOLD_PX = 120;

function MessageListSkeleton() {
  return (
    <div className="space-y-3 p-4">
      {Array.from({ length: 5 }).map((_, i) => (
        <div
          key={i}
          className={i % 2 === 0 ? "flex justify-start" : "flex justify-end"}
        >
          <Skeleton className="h-10 w-48 rounded-2xl" />
        </div>
      ))}
    </div>
  );
}

export function MessageList({
  conversationId,
  onRetry,
}: {
  conversationId: string;
  onRetry: (text: string) => void;
}) {
  const {
    data,
    isPending,
    isError,
    error,
    refetch,
    isRefetching,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useMessages(conversationId);

  const containerRef = useRef<HTMLDivElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const topSentinelRef = useRef<HTMLDivElement>(null);

  const isNearBottomRef = useRef(true);
  const [showNewMessagesPill, setShowNewMessagesPill] = useState(false);
  const previousMessageCountRef = useRef(0);
  const previousConversationIdRef = useRef(conversationId);

  const messages = useMemo(
    () => flattenMessagePages(data?.pages),
    [data?.pages],
  );

  const checkIsNearBottom = useCallback(() => {
    const el = containerRef.current;
    if (!el) return true;
    const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    return distanceFromBottom < NEAR_BOTTOM_THRESHOLD_PX;
  }, []);

  const scrollToBottom = useCallback((behavior: ScrollBehavior = "smooth") => {
    bottomRef.current?.scrollIntoView({ behavior, block: "end" });
    setShowNewMessagesPill(false);
  }, []);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    function handleScroll() {
      isNearBottomRef.current = checkIsNearBottom();
      if (isNearBottomRef.current) setShowNewMessagesPill(false);
    }

    el.addEventListener("scroll", handleScroll, { passive: true });
    return () => el.removeEventListener("scroll", handleScroll);
  }, [checkIsNearBottom]);

  useLayoutEffect(() => {
    const conversationChanged =
      previousConversationIdRef.current !== conversationId;
    const messageCountIncreased =
      messages.length > previousMessageCountRef.current;

    if (conversationChanged) {
      scrollToBottom("instant");
      isNearBottomRef.current = true;
    } else if (messageCountIncreased) {
      if (isNearBottomRef.current) {
        scrollToBottom("smooth");
      } else {
        setShowNewMessagesPill(true);
      }
    }

    previousMessageCountRef.current = messages.length;
    previousConversationIdRef.current = conversationId;
  }, [messages.length, conversationId, scrollToBottom]);

  useEffect(() => {
    const el = topSentinelRef.current;
    const container = containerRef.current;
    if (!el || !container) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasNextPage && !isFetchingNextPage) {
          const previousScrollHeight = container.scrollHeight;
          fetchNextPage().then(() => {
            requestAnimationFrame(() => {
              const newScrollHeight = container.scrollHeight;
              container.scrollTop += newScrollHeight - previousScrollHeight;
            });
          });
        }
      },
      { threshold: 0.1 },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  if (isPending) {
    return <MessageListSkeleton />;
  }

  if (isError) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-3 p-6 text-center">
        <AlertCircle className="h-8 w-8 text-destructive" />
        <div>
          <p className="text-sm font-medium">Couldn&apos;t load messages</p>
          <p className="text-xs text-muted-foreground">{error.message}</p>
        </div>
        <Button
          size="sm"
          variant="outline"
          onClick={() => refetch()}
          disabled={isRefetching}
        >
          {isRefetching ? "Retrying..." : "Try again"}
        </Button>
      </div>
    );
  }

  if (messages.length === 0) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-2 text-center text-muted-foreground">
        <MessageSquare className="h-8 w-8" />
        <p className="text-sm">No messages yet — say hello</p>
      </div>
    );
  }

  return (
    <div className="relative h-full">
      <div
        ref={containerRef}
        className="flex h-full flex-col overflow-y-auto py-2"
      >
        <div className="mt-auto flex flex-col">
          <div ref={topSentinelRef} className="flex justify-center py-2">
            {isFetchingNextPage && (
              <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
            )}
          </div>

          {messages.map((message, index) => {
            const previous = messages[index - 1];
            const showSenderName =
              !previous || previous.sender !== message.sender;
            return (
              <MessageBubble
                key={message._id}
                message={message}
                showSenderName={showSenderName}
                onRetry={onRetry}
              />
            );
          })}

          <div ref={bottomRef} />
        </div>
      </div>

      {showNewMessagesPill && (
        <button
          type="button"
          onClick={() => scrollToBottom("smooth")}
          className="absolute bottom-3 left-1/2 flex -translate-x-1/2 items-center gap-1.5 rounded-full bg-primary px-3.5 py-1.5 text-xs font-medium text-primary-foreground shadow-lg transition-transform hover:scale-105"
        >
          New messages
          <ArrowDown className="h-3.5 w-3.5" />
        </button>
      )}
    </div>
  );
}
