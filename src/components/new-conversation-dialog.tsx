"use client";

import { useState } from "react";
import { Loader2, Plus, Search } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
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
import { useCreateGroup } from "@/hooks/use-create-group";
import { useStartConversation } from "@/hooks/use-start-conversation";
import { useUserSearch } from "@/hooks/use-user-search";
import type { User } from "@/lib/types";

export function NewConversationDialog() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<User[]>([]);
  const [groupName, setGroupName] = useState("");

  const { data: results, isPending, isError } = useUserSearch(query);
  const startConversation = useStartConversation();
  const createGroup = useCreateGroup();

  const isGroupMode = selected.length >= 2;

  function toggleUser(user: User) {
    setSelected((prev) =>
      prev.some((u) => u._id === user._id)
        ? prev.filter((u) => u._id !== user._id)
        : [...prev, user],
    );
  }

  function reset() {
    setQuery("");
    setSelected([]);
    setGroupName("");
  }

  function handleOpenChange(next: boolean) {
    setOpen(next);
    if (!next) reset();
  }

  function handleConfirm() {
    if (isGroupMode) {
      if (!groupName.trim()) return;
      createGroup.mutate(
        { name: groupName.trim(), participants: selected },
        { onSuccess: () => handleOpenChange(false) },
      );
    } else if (selected.length === 1) {
      startConversation.mutate(selected[0]._id, {
        onSuccess: () => handleOpenChange(false),
      });
    }
  }

  const isSubmitting = startConversation.isPending || createGroup.isPending;
  const submitError = startConversation.error ?? createGroup.error;

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger
        render={
          <Button
            variant="outline"
            size="sm"
            className="w-full justify-start gap-2"
          />
        }
      >
        <Plus className="h-4 w-4" />
        New chat
      </DialogTrigger>

      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>
            {isGroupMode ? "New group" : "New conversation"}
          </DialogTitle>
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

          {selected.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {selected.map((user) => (
                <button
                  key={user._id}
                  type="button"
                  onClick={() => toggleUser(user)}
                  className="rounded-full bg-accent px-2.5 py-1 text-xs hover:bg-accent/70"
                >
                  {user.name} ×
                </button>
              ))}
            </div>
          )}

          {isGroupMode && (
            <Input
              placeholder="Group name"
              value={groupName}
              onChange={(e) => setGroupName(e.target.value)}
            />
          )}

          <ScrollArea className="h-64 rounded-md border">
            {query.trim().length === 0 && (
              <p className="p-4 text-center text-sm text-muted-foreground">
                Start typing to search for people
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

            {query.trim().length > 0 && results?.length === 0 && (
              <p className="p-4 text-center text-sm text-muted-foreground">
                No users found
              </p>
            )}

            {results?.map((user) => {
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

          {submitError && (
            <p className="text-sm text-destructive" role="alert">
              {submitError.message}
            </p>
          )}

          <Button
            className="w-full"
            disabled={
              selected.length === 0 ||
              (isGroupMode && !groupName.trim()) ||
              isSubmitting
            }
            onClick={handleConfirm}
          >
            {isSubmitting ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                {isGroupMode ? "Creating group..." : "Starting..."}
              </>
            ) : isGroupMode ? (
              "Create group"
            ) : (
              "Start conversation"
            )}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
