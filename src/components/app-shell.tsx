"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import { ConversationList } from "@/components/conversation-list";
import { LogoutButton } from "@/components/logout-button";
import { NewConversationDialog } from "@/components/new-conversation-dialog";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/store/auth-store";

function SidebarHeader() {
  const userName = useAuthStore((s) => s.user?.name);

  return (
    <div className="flex items-center justify-between border-b px-4 py-3">
      <div className="min-w-0">
        <div className="flex items-center gap-1.5">
          <p className="text-sm font-medium">Chats</p>
        </div>
        <p className="truncate text-xs text-muted-foreground">{userName}</p>
      </div>
      <LogoutButton />
    </div>
  );
}

function SidebarContent() {
  return (
    <div className="flex h-full flex-col">
      <SidebarHeader />
      <div className="border-b p-2">
        <NewConversationDialog />
      </div>
      <div className="min-h-0 flex-1">
        <ConversationList />
      </div>
    </div>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const isConversationRoute = pathname?.startsWith("/conversations/") ?? false;

  return (
    <div className="flex h-screen overflow-hidden">
      <aside
        className={cn(
          "w-full shrink-0 border-r md:block md:w-80",
          isConversationRoute ? "hidden" : "block",
        )}
      >
        <SidebarContent />
      </aside>

      <div
        className={cn(
          "min-w-0 flex-1 flex-col md:flex",
          isConversationRoute ? "flex" : "hidden md:flex",
        )}
      >
        {children}
      </div>
    </div>
  );
}
