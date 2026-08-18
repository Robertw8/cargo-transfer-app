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
