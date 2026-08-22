import type { DirectConversation, GroupConversation } from "@/lib/types";

type Conversation = DirectConversation | GroupConversation;

export function getConversationDisplayName(conversation: Conversation): string {
  if (conversation.type === "group") {
    return conversation.name || "Unnamed group";
  }
  return conversation.participant.name;
}

export function getConversationAvatarFallback(
  conversation: Conversation,
): string {
  const name = getConversationDisplayName(conversation);
  return name.charAt(0).toUpperCase();
}

export function getOtherParticipantIds(
  conversation: GroupConversation,
  currentUserId: string,
): string[] {
  return conversation.participantIds.filter((id) => id !== currentUserId);
}
