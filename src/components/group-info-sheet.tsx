"use client";

import { useState } from "react";
import {
  Check,
  Crown,
  Info,
  LogOut,
  Pencil,
  ShieldPlus,
  UserMinus,
} from "lucide-react";
import { AddMembersDialog } from "@/components/add-members-dialog";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  useLeaveGroup,
  usePromoteAdmin,
  useRemoveParticipant,
  useRenameGroup,
} from "@/hooks/use-group-actions";
import type { GroupConversation } from "@/lib/types";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/store/auth-store";
import { useUsersCacheStore } from "@/store/users-cache-store";

export function GroupInfoSheet({
  conversation,
}: {
  conversation: GroupConversation;
}) {
  const [open, setOpen] = useState(false);
  const [isEditingName, setIsEditingName] = useState(false);
  const [nameDraft, setNameDraft] = useState(conversation.name ?? "");

  const currentUserId = useAuthStore((s) => s.user?._id);
  const usersById = useUsersCacheStore((s) => s.usersById);

  const removeParticipant = useRemoveParticipant(conversation._id);
  const promoteAdmin = usePromoteAdmin(conversation._id);
  const renameGroup = useRenameGroup(conversation._id);
  const leaveGroup = useLeaveGroup(conversation._id);

  const isCurrentUserAdmin =
    !!currentUserId && (conversation.admins ?? []).includes(currentUserId);

  function handleSaveName() {
    const trimmed = nameDraft.trim();
    if (trimmed && trimmed !== conversation.name) {
      renameGroup.mutate(trimmed);
    }
    setIsEditingName(false);
  }

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger
        className={cn(buttonVariants({ variant: "ghost", size: "icon" }))}
      >
        <Info className="h-5 w-5" />
      </SheetTrigger>

      <SheetContent side="right" className="w-full sm:max-w-sm">
        <SheetHeader>
          <SheetTitle>Group info</SheetTitle>
        </SheetHeader>

        <div className="flex flex-col gap-2 px-4 pb-4">
          <div className="flex items-center gap-2 mb-6">
            {isEditingName ? (
              <>
                <Input
                  value={nameDraft}
                  onChange={(e) => setNameDraft(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSaveName()}
                  autoFocus
                />
                <Button
                  size="icon"
                  variant="ghost"
                  onClick={handleSaveName}
                  disabled={renameGroup.isPending}
                >
                  <Check className="h-4 w-4" />
                </Button>
              </>
            ) : (
              <>
                <p className="flex-1 text-sm font-medium">
                  {conversation.name || "Unnamed group"}
                </p>
                {isCurrentUserAdmin && (
                  <Button
                    size="icon"
                    variant="ghost"
                    onClick={() => setIsEditingName(true)}
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </Button>
                )}
              </>
            )}
          </div>

          <div>
            <div>
              {isCurrentUserAdmin && (
                <AddMembersDialog conversation={conversation} />
              )}
            </div>

            <div className="space-y-1">
              {conversation.participantIds?.map((userId) => {
                const user = usersById[userId];
                const isAdmin = (conversation.admins ?? []).includes(userId);
                const isSelf = userId === currentUserId;
                const displayName = user?.name ?? "Member";

                return (
                  <div
                    key={userId}
                    className="flex items-center gap-2 rounded-md px-2 py-1.5 hover:bg-accent"
                  >
                    <Avatar className="h-8 w-8">
                      <AvatarFallback className="text-xs">
                        {displayName.charAt(0).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm">
                        {displayName}
                        {isSelf && " (you)"}
                      </p>
                      {isAdmin && (
                        <span className="flex items-center gap-1 text-xs text-muted-foreground">
                          <Crown className="h-3 w-3" /> Admin
                        </span>
                      )}
                    </div>

                    {isCurrentUserAdmin && !isSelf && (
                      <div className="flex gap-1">
                        {!isAdmin && (
                          <Button
                            size="icon"
                            variant="ghost"
                            title="Promote to admin"
                            onClick={() => promoteAdmin.mutate(userId)}
                            disabled={promoteAdmin.isPending}
                          >
                            <ShieldPlus className="h-3.5 w-3.5" />
                          </Button>
                        )}
                        <Button
                          size="icon"
                          variant="ghost"
                          title="Remove member"
                          onClick={() => removeParticipant.mutate(userId)}
                          disabled={removeParticipant.isPending}
                        >
                          <UserMinus className="h-3.5 w-3.5 text-destructive" />
                        </Button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <Button
            variant="outline"
            className="mt-2 gap-2 text-destructive hover:text-destructive"
            onClick={() => leaveGroup.mutate()}
            disabled={leaveGroup.isPending}
          >
            <LogOut className="h-4 w-4" />
            {leaveGroup.isPending ? "Leaving..." : "Leave group"}
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}
