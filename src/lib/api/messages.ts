import type { Message } from "@/lib/types";
import { apiClient } from "./client";

export const messagesApi = {
  send: async (conversationId: string, text: string): Promise<Message> => {
    const { data } = await apiClient.post<Message>("/messages", {
      conversationId,
      text,
    });
    return data;
  },
};
