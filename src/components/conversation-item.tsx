"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { MoreVertical, Trash2, Users } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { messagesQueryKey } from "@/hooks/use-messages";
import { conversationsApi } from "@/lib/api/conversations";
import {
  getConversationAvatarFallback,
  getConversationDisplayName,
} from "@/lib/conversation-helpers";
import type { DirectConversation, GroupConversation } from "@/lib/types";
import { cn } from "@/lib/utils";
import { useHiddenConversationsStore } from "@/store/hidden-conversations-store";

function formatTimestamp(iso: string): string {
  const date = new Date(iso);
  const now = new Date();
  const isToday = date.toDateString() === now.toDateString();
  if (isToday)
    return date.toLocaleTimeString(undefined, {
      hour: "2-digit",
      minute: "2-digit",
    });
  return date.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

export function ConversationItem({
  conversation,
}: {
  conversation: DirectConversation | GroupConversation;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const queryClient = useQueryClient();
  const hideConversation = useHiddenConversationsStore(
    (s) => s.hideConversation,
  );
  const [confirmOpen, setConfirmOpen] = useState(false);

  const isActive = pathname === `/conversations/${conversation._id}`;
  const displayName = getConversationDisplayName(conversation);
  const avatarFallback = getConversationAvatarFallback(conversation);

  function handleMouseEnter() {
    queryClient.prefetchInfiniteQuery({
      queryKey: messagesQueryKey(conversation._id),
      queryFn: ({ pageParam }: { pageParam?: string }) =>
        conversationsApi.getMessages(conversation._id, pageParam),
      initialPageParam: undefined,
    });
  }

  function handleDelete() {
    hideConversation(conversation._id);
    setConfirmOpen(false);
    if (isActive) router.push("/");
  }

  return (
    <div
      className={cn(
        "group relative flex w-full items-center rounded-lg transition-colors hover:bg-accent",
        isActive && "bg-accent",
      )}
    >
      <Link
        href={`/conversations/${conversation._id}`}
        onMouseEnter={handleMouseEnter}
        className="flex min-w-0 flex-1 items-center gap-3 px-3 py-2.5"
        aria-current={isActive ? "true" : undefined}
      >
        <Avatar className="h-10 w-10 shrink-0">
          <AvatarFallback>{avatarFallback}</AvatarFallback>
        </Avatar>

        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <span className="flex items-center gap-1 truncate text-sm font-medium">
              {displayName}
              {conversation.type === "group" && (
                <Users
                  className="h-3 w-3 shrink-0 text-muted-foreground"
                  aria-label="Group"
                />
              )}
            </span>
            {conversation.lastMessage?.createdAt && (
              <span className="shrink-0 text-xs text-muted-foreground">
                {formatTimestamp(conversation.lastMessage.createdAt)}
              </span>
            )}
          </div>
          <p className="truncate text-xs text-muted-foreground">
            {conversation.lastMessage?.text ?? "No messages yet"}
          </p>
        </div>
      </Link>

      <DropdownMenu>
        <DropdownMenuTrigger
          className={cn(
            buttonVariants({ size: "icon", variant: "ghost" }),
            "mr-1 shrink-0 opacity-0 group-hover:opacity-100 focus-visible:opacity-100",
          )}
          onClick={(e) => e.stopPropagation()}
        >
          <MoreVertical className="h-4 w-4" />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem
            variant="destructive"
            className=""
            onSelect={(e) => {
              e.preventDefault();
              setConfirmOpen(true);
            }}
          >
            <Trash2 className="mr-2 h-4 w-4" />
            Delete
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this conversation?</AlertDialogTitle>
            <AlertDialogDescription>
              This removes it from your list only. The API doesn&apos;t support
              deleting a shared conversation, so the other participant(s) keep
              it, and it&apos;ll reappear here automatically if a new message
              arrives.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete}>Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
