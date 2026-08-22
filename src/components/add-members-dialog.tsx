"use client";

import { useState } from "react";
import { Loader2, Search, UserPlus } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button, buttonVariants } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useAddParticipants } from "@/hooks/use-group-actions";
import { useUserSearch } from "@/hooks/use-user-search";
import type { GroupConversation, User } from "@/lib/types";
import { cn } from "@/lib/utils";

export function AddMembersDialog({
  conversation,
}: {
  conversation: GroupConversation;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<User[]>([]);

  const { data: results, isPending, isError } = useUserSearch(query);
  const addParticipants = useAddParticipants(conversation._id);

  const existingIds = new Set(conversation.participantIds);
  const searchResults = results?.filter((u) => !existingIds.has(u._id));

  function toggleUser(user: User) {
    setSelected((prev) =>
      prev.some((u) => u._id === user._id)
        ? prev.filter((u) => u._id !== user._id)
        : [...prev, user],
    );
  }

  function handleOpenChange(next: boolean) {
    setOpen(next);
    if (!next) {
      setQuery("");
      setSelected([]);
    }
  }

  function handleConfirm() {
    addParticipants.mutate(selected, {
      onSuccess: () => handleOpenChange(false),
    });
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger
        className={cn(buttonVariants({ variant: "outline" }), "w-full")}
        title="Add members"
      >
        <UserPlus className="h-4 w-4" /> Add Members
      </DialogTrigger>

      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Add members</DialogTitle>
        </DialogHeader>

        <div className="space-y-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search by name or phone"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="pl-9"
              autoFocus
            />
          </div>

          <ScrollArea className="h-56 rounded-md border">
            {query.trim().length === 0 && (
              <p className="p-4 text-center text-sm text-muted-foreground">
                Start typing to search
              </p>
            )}
            {query.trim().length > 0 && isPending && (
              <div className="flex justify-center p-4">
                <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
              </div>
            )}
            {query.trim().length > 0 && isError && (
              <p className="p-4 text-center text-sm text-destructive">
                Search failed. Try again.
              </p>
            )}
            {query.trim().length > 0 && searchResults?.length === 0 && (
              <p className="p-4 text-center text-sm text-muted-foreground">
                No new users found
              </p>
            )}
            {searchResults?.map((user) => {
              const isSelected = selected.some((u) => u._id === user._id);
              return (
                <button
                  key={user._id}
                  type="button"
                  onClick={() => toggleUser(user)}
                  className="flex w-full items-center gap-3 px-3 py-2 text-left hover:bg-accent"
                >
                  <Checkbox
                    checked={isSelected}
                    className="pointer-events-none"
                  />
                  <Avatar className="h-8 w-8">
                    <AvatarFallback>
                      {user.name.charAt(0).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <div className="min-w-0">
                    <p className="truncate text-sm">{user.name}</p>
                    <p className="truncate text-xs text-muted-foreground">
                      {user.phone}
                    </p>
                  </div>
                </button>
              );
            })}
          </ScrollArea>

          <Button
            className="w-full"
            disabled={selected.length === 0 || addParticipants.isPending}
            onClick={handleConfirm}
          >
            {addParticipants.isPending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Adding...
              </>
            ) : (
              `Add ${selected.length > 0 ? selected.length : ""} member${selected.length === 1 ? "" : "s"}`
            )}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
