"use client";

import { cn } from "@/lib/utils";
import { useSocketStore } from "@/store/socket-store";

const STATUS_LABEL: Record<string, string> = {
  connected: "Live",
  disconnected: "Reconnecting...",
  error: "Connection error",
};

export function ConnectionStatus() {
  const status = useSocketStore((s) => s.status);

  return (
    <span
      className="flex items-center gap-1.5 text-xs text-muted-foreground"
      title={STATUS_LABEL[status]}
    >
      <span
        className={cn(
          "h-2 w-2 rounded-full",
          status === "connected" && "bg-green-500",
          status === "disconnected" && "bg-muted-foreground/40 animate-pulse",
          status === "error" && "bg-destructive",
        )}
      />
    </span>
  );
}
