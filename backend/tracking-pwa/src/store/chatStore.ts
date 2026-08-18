import { create } from 'zustand';
import { ChatMessage } from '../types/chat';

type ChatStore = {
  messages: ChatMessage[];
  isOpen: boolean;
  isLoading: boolean;
  error: string | null;
  isDriverTyping: boolean;
  setMessages: (messages: ChatMessage[]) => void;
  addMessage: (message: ChatMessage) => void;
  setOpen: (isOpen: boolean) => void;
  setDriverTyping: (isDriverTyping: boolean) => void;
  setLoading: (isLoading: boolean) => void;
  setError: (error: string | null) => void;
  updateReadStatus: (tripId: string, readByDriver: boolean, readByClient: boolean) => void;
  clearChat: () => void;
};

export const useChatStore = create<ChatStore>((set) => ({
  messages: [],
  isOpen: false,
  isLoading: false,
  error: null,
  isDriverTyping: false,
  setMessages: (messages) => set({ messages }),
  addMessage: (message) => set((state) => state.messages.some((item) => item.id === message.id) ? state : { messages: [...state.messages, message] }),
  setOpen: (isOpen) => set({ isOpen }),
  setDriverTyping: (isDriverTyping) => set({ isDriverTyping }),
  setLoading: (isLoading) => set({ isLoading }),
  setError: (error) => set({ error }),
  updateReadStatus: (tripId, readByDriver, readByClient) => set((state) => ({
    messages: state.messages.map((message) => message.tripId === tripId ? { ...message, readByDriver, readByClient } : message)
  })),
  clearChat: () => set({ messages: [], isOpen: false, isLoading: false, error: null, isDriverTyping: false })
}));
