export type ChatSenderType = 'driver' | 'client';

export type ChatMessage = {
  id: string;
  tripId: string;
  senderType: ChatSenderType;
  text: string;
  createdAt: string;
  readByDriver: boolean;
  readByClient: boolean;
};

export type ChatHistoryResponse = {
  messages: ChatMessage[];
};

export type ChatConnectionStatus = 'connected' | 'reconnecting' | 'offline';

export type ChatReadUpdated = {
  tripId: string;
  readByDriver: boolean;
  readByClient: boolean;
  updatedAt: string;
};
