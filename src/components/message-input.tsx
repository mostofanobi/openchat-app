"use client";

import { type KeyboardEvent, useState } from "react";
import { SendHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import type { useSendMessage } from "@/hooks/use-send-message";

export function MessageInput({
  sendMessage,
}: {
  sendMessage: ReturnType<typeof useSendMessage>;
}) {
  const [text, setText] = useState("");
  const trimmed = text.trim();
  const canSend = trimmed.length > 0 && !sendMessage.isPending;

  function handleSend() {
    if (!canSend) return;
    sendMessage.mutate(trimmed);
    setText("");
  }

  function handleKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  }

  return (
    <div className="flex items-end gap-2 border-t p-3">
      <Textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="Type a message..."
        rows={1}
        className="max-h-32 min-h-9 resize-none"
      />
      <Button size="icon" onClick={handleSend} disabled={!canSend}>
        <SendHorizontal className="h-4 w-4" />
      </Button>
    </div>
  );
}
