"use client";

import Link from "next/link";
import { ArrowLeft, Users } from "lucide-react";
import { GroupInfoSheet } from "@/components/group-info-sheet";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { useConversations } from "@/hooks/use-conversations";
import {
  getConversationAvatarFallback,
  getConversationDisplayName,
} from "@/lib/conversation-helpers";

export function ChatHeader({ conversationId }: { conversationId: string }) {
  const { data: conversations } = useConversations();
  const conversation = conversations?.find((c) => c._id === conversationId);

  if (!conversation) {
    return (
      <div className="flex items-center gap-2 border-b px-4 py-3">
        <Link href="/" className="md:hidden">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-5 w-5" />
          </Button>
        </Link>
        <Avatar className="h-9 w-9">
          <AvatarFallback></AvatarFallback>
        </Avatar>
      </div>
    );
  }

  const displayName = getConversationDisplayName(conversation);
  const avatarFallback = getConversationAvatarFallback(conversation);

  return (
    <div className="flex items-center justify-between gap-2 border-b px-4 py-3">
      <div className="flex min-w-0 items-center gap-3">
        <Link href="/" className="md:hidden">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-5 w-5" />
          </Button>
        </Link>
        <Avatar className="h-9 w-9">
          <AvatarFallback>{avatarFallback}</AvatarFallback>
        </Avatar>
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <p className="truncate text-sm font-medium">{displayName}</p>
            {conversation.type === "group" && (
              <Users
                className="h-3.5 w-3.5 shrink-0 text-muted-foreground"
                aria-label="Group conversation"
              />
            )}
          </div>
        </div>
      </div>

      {conversation.type === "group" && (
        <GroupInfoSheet conversation={conversation} />
      )}
    </div>
  );
}
