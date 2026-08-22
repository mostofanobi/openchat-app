import type {
  ConversationsResponse,
  DirectConversation,
  GroupConversation,
  MessagePage,
} from "@/lib/types";
import { apiClient } from "./client";

export const conversationsApi = {
  list: async (): Promise<ConversationsResponse> => {
    const { data } = await apiClient.get<
      ConversationsResponse | { data: ConversationsResponse }
    >("/conversations");
    return Array.isArray(data)
      ? data
      : ((data as { data: ConversationsResponse })?.data ?? []);
  },

  startDirect: async (userId: string): Promise<DirectConversation> => {
    const { data } = await apiClient.post<
      | DirectConversation
      | { data: DirectConversation }
      | { conversation: DirectConversation }
    >("/conversations", {
      userId,
      participantId: userId,
    });
    if (data && typeof data === "object") {
      if ("data" in data && data.data) return data.data as DirectConversation;
      if ("conversation" in data && data.conversation)
        return data.conversation as DirectConversation;
    }
    return data as DirectConversation;
  },

  createGroup: async (
    name: string,
    participantIds: string[],
  ): Promise<GroupConversation> => {
    const { data } = await apiClient.post<
      | GroupConversation
      | { data: GroupConversation }
      | { conversation: GroupConversation }
    >("/conversations/group", {
      name,
      participantIds,
      // participants: participantIds,
    });
    if (data && typeof data === "object") {
      if ("data" in data && data.data) return data.data as GroupConversation;
      if ("conversation" in data && data.conversation)
        return data.conversation as GroupConversation;
    }
    return data as GroupConversation;
  },

  getMessages: async (
    conversationId: string,
    cursor?: string,
  ): Promise<MessagePage> => {
    const { data } = await apiClient.get<MessagePage>(
      `/conversations/${conversationId}/messages`,
      { params: cursor ? { before: cursor } : undefined },
    );
    return data;
  },

  addParticipants: async (
    conversationId: string,
    userIds: string[],
  ): Promise<GroupConversation> => {
    const { data } = await apiClient.post<GroupConversation>(
      `/conversations/${conversationId}/participants`,
      { userIds },
    );
    return data;
  },

  removeParticipant: async (
    conversationId: string,
    userId: string,
  ): Promise<void> => {
    await apiClient.delete(
      `/conversations/${conversationId}/participants/${userId}`,
    );
  },

  promoteAdmin: async (
    conversationId: string,
    userId: string,
  ): Promise<GroupConversation> => {
    const { data } = await apiClient.post<GroupConversation>(
      `/conversations/${conversationId}/admins`,
      { userId },
    );
    return data;
  },

  rename: async (
    conversationId: string,
    name: string,
  ): Promise<GroupConversation> => {
    const { data } = await apiClient.patch<GroupConversation>(
      `/conversations/${conversationId}`,
      { name },
    );
    return data;
  },
};
