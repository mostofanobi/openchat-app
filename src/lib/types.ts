export interface User {
  _id: string;
  phone: string;
  name: string;
}

export type ConversationType = "direct" | "group";

export interface GroupConversation {
  _id: string;
  type: "group";
  name?: string;
  participantIds: string[];
  admins?: string[];
  lastMessage?: Partial<Message>;
  updatedAt: string;
}

export interface DirectConversation {
  _id: string;
  type: "direct";
  participant: User;
  lastMessage?: Partial<Message>;
  updatedAt: string;
}

export type ConversationsResponse = (DirectConversation | GroupConversation)[];

export interface Message {
  _id: string;
  conversation: string;
  sender: string;
  text: string;
  createdAt: string;
  status?: "pending" | "failed";
}

export interface MessagePage {
  messages: Message[];
  nextCursor?: string | null;
}

export interface LoginPayload {
  phone: string;
  name: string;
}

export interface LoginResponse {
  token: string;
  user: User;
}

export interface ApiError {
  message: string;
  status: number;
}
