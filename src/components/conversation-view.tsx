"use client";

import { useCallback } from "react";
import { ChatHeader } from "@/components/chat-header";
import { MessageInput } from "@/components/message-input";
import { MessageList } from "@/components/message-list";
import { useSendMessage } from "@/hooks/use-send-message";

export function ConversationView({
  conversationId,
}: {
  conversationId: string;
}) {
  const sendMessage = useSendMessage(conversationId);
  const handleRetry = useCallback(
    (text: string) => sendMessage.mutate(text),
    [sendMessage],
  );

  return (
    <div className="flex h-full min-h-0 flex-col">
      <ChatHeader conversationId={conversationId} />
      <div className="min-h-0 flex-1">
        <MessageList conversationId={conversationId} onRetry={handleRetry} />
      </div>
      <MessageInput sendMessage={sendMessage} />
    </div>
  );
}
