import { ChatSender } from './chat-sender.type';

export type ChatMessageResponse = {
  id: string;
  tripId: string;
  senderType: ChatSender;
  text: string;
  createdAt: string;
  readByDriver: boolean;
  readByClient: boolean;
};
