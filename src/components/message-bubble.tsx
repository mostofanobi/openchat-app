"use client";

import { memo } from "react";
import { AlertCircle, Loader2 } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import type { Message } from "@/lib/types";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/store/auth-store";
import { useUsersCacheStore } from "@/store/users-cache-store";

function formatMessageTime(iso: string): string {
  return new Date(iso).toLocaleTimeString(undefined, {
    hour: "2-digit",
    minute: "2-digit",
  });
}

const AVATAR_COLUMN_WIDTH = "1.75rem";

const MessageBubbleComponent = ({
  message,
  showSenderName,
  onRetry,
}: {
  message: Message;
  showSenderName: boolean;
  onRetry?: (text: string) => void;
}) => {
  const currentUserId = useAuthStore((s) => s.user?._id);
  const sender = useUsersCacheStore((s) => s.usersById[message.sender]);
  const isOwn = message.sender === currentUserId;

  const senderName = sender?.name ?? "Unknown user";
  const senderInitial = senderName.charAt(0).toUpperCase();

  return (
    <div
      className={cn(
        "flex w-full flex-col px-4 py-1",
        isOwn ? "items-end" : "items-start",
      )}
    >
      <div
        className={cn(
          "flex w-full items-end gap-2",
          isOwn ? "flex-row-reverse" : "flex-row",
        )}
      >
        {!isOwn && (
          <Avatar className="h-7 w-7 shrink-0">
            <AvatarFallback className="text-xs">{senderInitial}</AvatarFallback>
          </Avatar>
        )}

        <div
          className={cn(
            "flex w-fit max-w-[85%] flex-col sm:max-w-[65%]",
            isOwn ? "items-end" : "items-start",
          )}
        >
          {showSenderName && !isOwn && (
            <span className="mb-0.5 px-1 text-xs text-muted-foreground">
              {senderName}
            </span>
          )}
          <div
            className={cn(
              "w-fit rounded-2xl px-3.5 py-2 text-sm",
              isOwn ? "bg-primary text-primary-foreground" : "bg-muted",
              message.status === "pending" && "opacity-60",
              message.status === "failed" &&
                "border border-destructive/50 opacity-80",
            )}
          >
            <p className="whitespace-pre-wrap break-words">{message.text}</p>
          </div>
        </div>
      </div>

      <div
        className="mt-0.5 flex items-center gap-1.5 text-[11px] text-muted-foreground"
        style={
          !isOwn
            ? { paddingLeft: `calc(${AVATAR_COLUMN_WIDTH} + 0.5rem)` }
            : undefined
        }
      >
        {message.status === "pending" && (
          <Loader2 className="h-3 w-3 animate-spin" />
        )}
        {message.status === "failed" ? (
          <button
            type="button"
            onClick={() => onRetry?.(message.text)}
            className="flex items-center gap-1 text-destructive hover:underline"
          >
            <AlertCircle className="h-3 w-3" />
            Failed — tap to retry
          </button>
        ) : (
          <span>{formatMessageTime(message.createdAt)}</span>
        )}
      </div>
    </div>
  );
};

export const MessageBubble = memo(MessageBubbleComponent);
